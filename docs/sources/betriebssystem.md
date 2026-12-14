# Source material: world `betriebssystem` (operating system development)

Status: **source material, world not created yet.** Start with `/welt-gliedern betriebssystem`, using the proposal in section 2; then `/gebiet-gliedern` and `/lektionen-erstellen` per area. All lesson facts and code below come from the owner's own OS project (repo `hilderonny/betriebssystem`, private; this file is self-contained so a session without access to it can work). Extend this file milestone by milestone as the owner and Claude go through them.

## 1. The project behind the world
- Own operating system from scratch for real x86_64 Intel PCs (UEFI, USB, PCIe, SATA; no PS/2, IDE, WLAN or 32-bit). Goal: make older PCs useful without Windows/Linux/BSD. Hobby project.
- Vision: a Claude-Code-like program runs inside the OS and develops the system while it runs: modules are unloaded, rebuilt and reloaded, the PC never reboots.
- No third-party code or libraries, crypto included (TLS built from RFCs with official test vectors). Only exception so far: the bootloader Limine (and its header `limine.h`).
- Language C (clang, freestanding), build with `make`, ISO image, CI on GitHub Actions (free tier). Test PC of the owner: Asus ROG G20, Intel i7-6700, UEFI 64-bit, 1920×1080, 16 GB RAM (M1 and M2 confirmed on it).
- The owner learns along: every milestone is explained first, then planned together, then built, then the code is walked through. This world turns those explanations into lessons.

### Milestones (roadmap)
| # | Milestone | State |
|---|---|---|
| M1 | Boot on real hardware, text console, CI | done, fully explained (section 3) |
| M2 | GDT, TSS, IDT, panic screen, self-tests | done, explanation pending (facts in section 4) |
| M3 | Physical page allocator, paging, kernel heap | being planned |
| M4 | ACPI, LAPIC/IOAPIC, timer, PCIe enumeration | open |
| M5 | Module system with hot reload and state handover | open |
| M6 | xHCI, USB keyboard (German layout), text terminal | open |
| M7 | Intel LAN driver, IPv4, DHCP, DNS, TCP | open |
| M8 | Own crypto primitives with RFC test vectors | open |
| M9 | TLS 1.3, X.509, HTTPS | open |
| M10 | Claude terminal (Anthropic API, tool use) | open |
| M11 | Live update: load CI-built modules, no reboot | open |
| M12 | Graphical desktop, mouse, windows | open |
| M13 | AHCI, GPT, FAT32 | open |
| M14 | Compiler inside the OS | open |

## 2. Proposed world structure (not yet approved by the owner)
World `betriebssystem`, title „Betriebssystem bauen“, category `programming`, biome `tech`, icon 🖥️. At most 6 areas, so milestones are grouped. Create an area only once its milestones have been explained.

| # | Area id | Milestones | Age | After | Area item idea |
|---|---|---|---|---|---|
| 1 | `boot` 🔌 „Der Start“ | M1 | 16–99 | – | „Boot-Stick“ (accessory, USB stick in hand) |
| 2 | `cpu` | M2, M4 | 16–99 | boot | later |
| 3 | `memory` | M3 | 16–99 | cpu | later |
| 4 | `modules` | M5, M11 | | | later |
| 5 | `devices` | M6, M7 | | | later |
| 6 | `crypto` | M8–M10 | | | later |
M12–M14 do not fit; decide with the owner when they come (e.g. a second world). Area `boot`: about 8 lessons along the parts of section 3 (all parts explained).

Analogy candidates (add to `docs/content-guide.md` → Subject rules when the world is created): firmware = caretaker who switches on the lights and opens the door; Limine request = note left in the kernel file that the bootloader fills in; framebuffer = a wall of light bulbs, one memory cell per bulb; bitmap font = stencil of 8×8 squares.

## 3. M1 explained (parts 1–3 told to the owner)
Code excerpts follow the kernel's naming rule (owner decision D16): full, self-explanatory names and comments a human can follow, because the owner learns from the code.

### Part 1: What happens when you switch on the PC
1. **Firmware starts.** The CPU begins with a program stored on the mainboard: formerly BIOS, today UEFI. It tests memory, finds graphics, USB and drives, then looks for something bootable.
2. **Firmware finds the bootloader.** UEFI reads a FAT partition on the USB stick and starts `EFI/BOOT/BOOTX64.EFI`. Legacy BIOS loads the first 512 bytes of the stick instead. The project's ISO contains both, so it runs on old and new PCs.
3. **The bootloader loads the kernel.** Limine does the tedious preparation: switches the CPU into 64-bit long mode (a PC starts in 16-bit mode like a computer from 1981), sets a graphics mode via UEFI (1920×1080 on the test PC), loads `kernel.elf` into memory and jumps into it. Which kernel is loaded is set in `limine.conf`:
   ```
   timeout: 3
   /Betriebssystem
       protocol: limine
       path: boot():/boot/kernel.elf
   ```
4. **From here it is our code.** The function `kmain()` starts. No Windows, no library below: only CPU, memory and hardware.
Using Limine instead of an own bootloader was a deliberate shortcut: a lot of work without any new capability.

### Part 1b: Why `kernel.elf`? (owner's question)
- **ELF** = *Executable and Linkable Format*, the file format for executable programs (like `.exe` on Windows, whose format is called PE). The name `kernel.elf` was chosen by the project; the extension is only a hint for humans, Limine recognises the format by its content.
- A program is not just machine code: the loader must know which part goes where in memory and what is allowed there. An ELF file starts with a header describing its parts (program headers). The kernel's parts:
  ```
  VirtAddr            Size    Flags  Content
  0xffffffff80000000  0x110   RW     requests to Limine
  0xffffffff80001000  0x2406  R E    machine code (executable)
  0xffffffff80004000  0xf98   R      constants, e.g. the font
  0xffffffff80005000  0x50e1  RW     variables and stacks
  ```
  R = read, W = write, E = execute. Code may run but not be changed, data the other way round, so errors show up immediately instead of doing silent damage. The split is defined by `kernel/linker.ld` (sections `.limine_requests`, `.text`, `.rodata`, `.data`/`.bss`, each page-aligned).
- `0xffffffff80000000` lies at the very top of the 64-bit address space („higher half“), leaving the bottom free for later programs (explained in M3).
- Why ELF: openly documented and produced directly by the compiler. ELF also exists as an *object file* with placeholders (relocations) resolved at load time, which M5 needs: every replaceable module becomes such a file that the running system links in and removes again.
- The whole kernel was 63 KB at that time.

### Part 2: How the kernel talks to Limine and how pixels become text
1. **Requests to Limine.** The kernel cannot call the bootloader: when `kmain()` runs, Limine is gone. So the kernel leaves „notes“ in its file, in section `.limine_requests`. Each note has a fixed ID number:
   ```c
   static volatile struct limine_framebuffer_request framebuffer_request = {
       .id = LIMINE_FRAMEBUFFER_REQUEST, .revision = 0 };
   ```
   While loading, Limine searches the file for these IDs and writes the answer into the note (a pointer to the result). `kmain()` then just reads `framebuffer_request.response->framebuffers[0]`. The kernel requests the framebuffer, the memory map („which RAM is free?“), the bootloader name and the firmware type (BIOS, UEFI 32-bit, UEFI 64-bit). `volatile` tells the compiler: this value changes from outside, do not optimise it away.
2. **Framebuffer.** Memory that the graphics card continuously transfers to the screen. Each pixel has 4 bytes: blue, green, red, one unused byte. At 1920×1080 that is about 8 MB. Writing there shows up on the monitor immediately:
   ```c
   uint8_t *line_start = (uint8_t *)screen->address + y * screen->pitch;
   ((uint32_t *)line_start)[x] = pixel_value;
   ```
   `pitch` is the length of one screen line in bytes. It can be larger than width × 4 because some graphics cards pad lines, so always calculate with `pitch`, never with the width.
3. **Font.** A screen knows no letters, only pixels. The kernel uses a public-domain 8×8 bitmap font: each character is 8 bytes, each byte one pixel row, a set bit is a bright pixel (bit 0 = left pixel). The „A“:
   ```
   0x0C  ..##....
   0x1E  .####...
   0x33  ##..##..
   0x33  ##..##..
   0x3F  ######..
   0x33  ##..##..
   0x33  ##..##..
   0x00  ........
   ```
   `draw_character()` walks these bits and paints each bit as a 2×2 block, because 8 pixels are tiny on a Full-HD monitor (hence the blocky look). Only ASCII, so the screen shows „laeuft“ instead of „läuft“; a better font with umlauts is on the roadmap.
4. **Console on top.** `console.c` remembers the cursor (column, row), moves to the next line on `\n` and scrolls everything up at the bottom. `kernel_print()` is a mini `printf` for text, decimal and hex numbers. There is no standard library, so even this is written by hand (also `memcpy`, `memset`, `memmove`, `memcmp` in `lib.c`, because the compiler may emit calls to them).
5. **Serial port (COM1).** Every character also goes to COM1 (115200 baud, 8N1), an ancient serial interface. The owner's PC probably lacks it, which does no harm. QEMU writes it to a file, so the automatic test checks for „BOOT OK“ without looking at the screen.

### Part 3: How the source code becomes a bootable USB stick
1. **Compile.** `clang` translates each `.c` file into machine code. Normally it builds programs for an existing operating system; switches tell it there is none:
   - `-ffreestanding`: no standard library, so no `printf` or `malloc`; hence the self-written `kernel_print` and `memcpy`.
   - `-mno-sse -mno-mmx -mno-80387`: no floating-point or vector instructions; otherwise every interrupt would have to save hundreds of extra bytes of processor state.
   - `-mno-red-zone`: switches off an optimisation where functions use memory below the stack pointer; an interrupt would overwrite exactly that area.
   - `-mcmodel=kernel`: the code lives in the top 2 GB of the address space, the compiler generates matching addresses.
   Also `-target x86_64-unknown-none` (no OS as target).
2. **Link.** The linker `ld.lld` joins all parts into `kernel.elf`. `kernel/linker.ld` decides what goes where: Limine requests first, then code, constants and variables (the table of part 1b). Entry point `kmain`.
3. **Build the ISO.** `xorriso` packs kernel, `limine.conf` and Limine's start files for BIOS and UEFI into an ISO file; then `limine bios-install` writes the BIOS start code into the first sectors. The result is „hybrid“: boots from CD and USB stick, with UEFI and BIOS. All steps are in the `Makefile`, so a single `make` is enough (it also fetches Limine's binary release from GitHub).
4. **Test automatically.** `make check` does three things:
   - **Meta tests** (from the owner's project template) check that the docs keep their word limits and have no dangling references.
   - The **boot test** starts the ISO twice in the emulator QEMU, once with UEFI firmware (OVMF), once with BIOS; it reads the serial output and requires `BOOT OK` without `FAIL` or `PANIC`.
   - The kernel's **self-tests** run along automatically.
   A git hook (pre-commit) runs `make check` before every commit, so nothing red reaches the repository. `make run` / `make run-bios` start QEMU interactively.
5. **GitHub Actions.** On every push GitHub starts a fresh Linux machine and follows `.github/workflows/build.yml`: install tools (clang, lld, xorriso, QEMU, OVMF), run `make check`, build and check the panic test, offer the ISOs as downloads (artifacts). About 3 minutes per run; with 2,000 free minutes a month for private repos that is about 600 runs.
- **Why the effort?** In an operating system bugs often show up days later, and there is no debugger to help. If every push boots automatically in two firmware variants, you know at once which change broke something.
- The owner writes the ISO to a USB stick (Etcher or Rufus in DD mode) and boots the PC from it, Secure Boot off if needed.

## 4. M2 facts (built; explanation to the owner pending, extend after it)
- **GDT** (Global Descriptor Table): segment table the CPU still requires in 64-bit mode. Entries: null, kernel code 0x08, kernel data 0x10, user data 0x18, user code 0x20 (both privilege level 3), TSS 0x28. User data before user code because `sysret` derives both from one base.
- **TSS** (Task State Segment): in 64-bit mode mainly a list of emergency stacks. IST1 = 16 KiB stack for double fault, NMI and machine check, so these work even if the normal stack is broken.
- **IDT** (Interrupt Descriptor Table): 256 entries saying which function handles which interrupt or exception. Vectors 0–31 are CPU exceptions (0 division by zero, 3 breakpoint, 8 double fault, 13 general protection, 14 page fault …), 32–255 are free for hardware interrupts (M4). Assembly stubs (`exception_stub_<n>`, `common_exception_entry`) save all registers into `struct interrupted_cpu_state` and call the C function `handle_exception`.
- Policy: breakpoint (`int3`) is counted and returns; every other exception calls `panic_with_cpu_state` and shows the **panic screen**: red background, title „PANIK“, German exception name, vector, error code and all registers (RIP = where it crashed, RSP, CR2 = faulting address on page faults, CR3, RFLAGS …), also written to COM1 with the word `PANIC`, then the CPU halts. Before M2 an exception caused a silent reboot (triple fault).
- **Self-tests** before `BOOT OK` (`selftest_run_all`), each printing `TEST <name> OK|FAIL`: `gdt_loaded` (CS = 0x08), `idt_breakpoint` (`int3` returns, counter increments), `kprintf_format` (formatting of `kernel_print`).
- A special build (`make PANIC_TEST=1`) divides by zero on purpose; CI checks that its log contains `PANIC` and „Division durch Null“. The owner saw both ISOs work on the ROG G20.
