; ==========================================================================
; NexHigh Linux — hobby kernel v0.1 "Halcyon"
; Real x86 MBR bootloader + 32-bit protected-mode kernel + native nexsh
; Build: nasm -f bin boot.asm -o nexhigh-kernel.img
; ==========================================================================
[org 0x7C00]
[bits 16]

CODE_SEG equ 0x08
DATA_SEG equ 0x10

; ============================ STAGE 1 (MBR) ============================
start:
    cli
    xor ax, ax
    mov ds, ax
    mov es, ax
    mov ss, ax
    mov sp, 0x7C00
    sti

    mov [boot_drive], dl          ; BIOS passes boot device in DL
    mov byte [0x500], dl          ; stash for protected-mode stage

    ; --- load stage 2 in track-boundary-safe chunks ---
    ; floppy: 18 sectors/track, 2 heads, 80 cylinders.
    %macro READCHUNK 5        ; %1=cyl %2=head %3=startsector %4=count %5=dest
        mov ah, 0x02
        mov al, %4
        mov ch, %1
        mov dh, %2
        mov cl, %3
        mov dl, [boot_drive]
        mov bx, %5
        int 0x13
        jc disk_error
    %endmacro
    READCHUNK 0, 0, 2, 17, 0x7E00            ; track 0 head 0: sectors 2..18
    READCHUNK 0, 1, 1, 18, 0x7E00+17*512     ; track 0 head 1: sectors 1..18
    READCHUNK 1, 0, 1, 18, 0x7E00+35*512     ; track 1 head 0
    READCHUNK 1, 1, 1, 10, 0x7E00+53*512     ; track 1 head 1 (image ends at 10 needed: 17+18+18+10=63 ✓)

    ; --- banner (BX must be 0: int 10h teletype uses BH as page) ---
    xor bx, bx
    mov si, msg_rm
    call rm_print

    ; --- A20 (fast gate) ---
    in al, 0x92
    or al, 2
    out 0x92, al

    ; --- real mode -> protected mode ---
    cli
    lgdt [gdt_descriptor]
    mov eax, cr0
    or eax, 1
    mov cr0, eax
    jmp CODE_SEG:prot_start

disk_error:
    ; AH holds the return status of the failed int 13h call
    mov ch, ah                    ; stash
    mov si, msg_diskerr
    call rm_print
    mov si, msg_errcode
    call rm_print
    mov al, ch
    call rm_hex
    call crlf
.die:
    hlt
    jmp .die

crlf:
    push ax
    mov ah, 0x0E
    xor bx, bx
    mov al, 13
    int 0x10
    mov al, 10
    int 0x10
    pop ax
    ret

rm_print:
    lodsb
    or al, al
    jz .done
    mov ah, 0x0E
    xor bx, bx
    int 0x10
    jmp rm_print
.done:
    ret

; prints AL's hex nibbles
rm_hex:
    mov ah, 0x0E
    xor bx, bx
    push ax
    and al, 0xF0
    shr al, 4
    cmp al, 10
    jb .d1
    add al, 'A'-10
    jmp .p1
.d1:
    add al, '0'
.p1:
    int 0x10
    pop ax
    mov ah, 0x0E
    xor bx, bx
    and al, 0x0F
    cmp al, 10
    jb .d2
    add al, 'A'-10
    jmp .p2
.d2:
    add al, '0'
.p2:
    int 0x10
    ret

msg_rm:      db 13,10,"NexHigh stage 1: sectors loaded, entering ring 0...",13,10,0
msg_diskerr: db "NexHigh stage 1: DISK READ FAILED err=",0
msg_errcode: db "0x",0

boot_drive: db 0

; ---------------- GDT ----------------
align 8
gdt:
    dq 0
    dq 0x00CF9A000000FFFF         ; flat code, ring 0
    dq 0x00CF92000000FFFF         ; flat data, ring 0
gdt_end:
gdt_descriptor:
    dw gdt_end - gdt - 1
    dd gdt

times 510-($-$$) db 0
dw 0xAA55

; NOTE: stage 2 begins here. NASM computes its address as 0x7C00+512=0x7E00,
; and stage 1 loads the sectors at 0x7E00 — addresses line up byte-for-byte.

; ============================ STAGE 2 (kernel) ============================
[bits 32]
prot_start:
    mov ax, DATA_SEG
    mov ds, ax
    mov es, ax
    mov fs, ax
    mov gs, ax
    mov ss, ax
    mov esp, 0x7C00

    call kcls
    mov eax, [0x46C]              ; remember BIOS tick base at boot
    mov [boot_ticks], eax
    mov esi, msg_banner
    call kprint
    mov esi, msg_rings
    call kprint
    call show_cpu
    mov esi, msg_hint
    call kprint
    call newline
    call kprompt

.shell:
    call poll_key
    jmp .shell

; ---------------- CPUID vendor ----------------
show_cpu:
    push eax
    push ebx
    push ecx
    push edx
    xor eax, eax
    cpuid
    mov esi, cpubuf
    mov [esi], ebx
    mov [esi+4], edx
    mov [esi+8], ecx
    mov byte [esi+12], 0
    mov esi, msg_cpu
    call kprint
    mov esi, cpubuf
    call kprint
    call newline
    pop edx
    pop ecx
    pop ebx
    pop eax
    ret
cpubuf: times 13 db 0

; ---------------- PS/2 keyboard ----------------
poll_key:
    in al, 0x64                   ; controller status
    test al, 1
    jz .none
    in al, 0x60                   ; scancode
    cmp al, 0x2A                  ; LShift make
    je .shon
    cmp al, 0x36                  ; RShift make
    je .shon
    cmp al, 0xAA                  ; LShift break
    je .shoff
    cmp al, 0xB6                  ; RShift break
    je .shoff
    cmp al, 0x1C                  ; Enter
    je .enter
    cmp al, 0x0E                  ; Backspace
    je .bs
    cmp al, 0x80                  ; ignore all break codes
    jae .none
    cmp al, 0x40                  ; bounds
    jae .none
    movzx ebx, al
    cmp byte [shift_on], 1
    jne .plain
    movzx eax, byte [scancode_map_shift + ebx]
    jmp .chk
.plain:
    movzx eax, byte [scancode_map + ebx]
.chk:
    or al, al
    jz .none
.store:
    call kputc                    ; echo typed char
    call pushbuf
    jmp .none
.bs:
    call kbs                      ; erase on screen
    call popbuf
    jmp .none
.enter:
    call newline
    call do_cmd
    mov dword [keylen], 0
    call kprompt
.none:
    ret
.shon:
    mov byte [shift_on], 1
    ret
.shoff:
    mov byte [shift_on], 0
    ret

pushbuf:                          ; AL = char, preserved here
    push ebx
    push ecx
    mov ecx, [keylen]
    cmp ecx, 70
    jae .full
    mov ebx, keybuf
    add ebx, ecx
    mov [ebx], al
    inc dword [keylen]
.full:
    pop ecx
    pop ebx
    ret

popbuf:
    mov eax, [keylen]
    test eax, eax
    jz .empty
    dec eax
    mov [keylen], eax
.empty:
    ret

; ---------------- command dispatcher ----------------
do_cmd:
    mov ecx, [keylen]
    test ecx, ecx
    jz .empty
    mov esi, keybuf
    xor edx, edx
.split:
    cmp edx, ecx
    jae .split_done
    mov al, [esi + edx]
    cmp al, ' '
    je .split_done
    cmp al, 0
    je .split_done
    mov [cmdbuf + edx], al
    inc edx
    cmp edx, 15
    jae .split_done
    jmp .split
.split_done:
    mov byte [cmdbuf + edx], 0
    ; ESI = keybuf + edx (start of args region), skip one separator space
    mov esi, keybuf
    add esi, edx
    cmp edx, ecx
    jae .noargs
    inc esi                        ; past the separating space
.sksp:                             ; tolerate extra spaces before args
    cmp byte [esi], ' '
    jne .noargs
    inc esi
    jmp .sksp
.noargs:
    mov [argptr], esi

    mov edi, c_help
    call veq
    jc .help
    mov edi, c_clear
    call veq
    jc .clear
    mov edi, c_echo
    call veq
    jc .echo
    mov edi, c_ver
    call veq
    jc .ver
    mov edi, c_about
    call veq
    jc .about
    mov edi, c_whoami
    call veq
    jc .whoami
    mov edi, c_uptime
    call veq
    jc .uptime
    mov edi, c_panic
    call veq
    jc .panic
    mov edi, c_reboot
    call veq
    jc .reboot
    mov edi, c_halt
    call veq
    jc .halt

    mov esi, msg_unknown
    call kprint
    mov esi, cmdbuf
    call kprint
    call newline
    ret
.empty:
    ret
.help:
    mov esi, msg_help
    call kprint
    ret
.clear:
    call kcls
    ret
.echo:
    mov esi, [argptr]
    call kprint
    call newline
    ret
.ver:
    mov esi, msg_ver
    call kprint
    ret
.about:
    mov esi, msg_about
    call kprint
    ret
.whoami:
    mov esi, msg_whoami
    call kprint
    ret
.uptime:
    mov eax, [0x46C]               ; BIOS tick counter (≈18.2/s)
    mov ebx, [boot_ticks]
    sub eax, ebx
    jnc .have
    xor eax, eax                   ; clock wrapped / not ticking: report 0
.have:
    cmp eax, 1092                  ; about a minute?
    jb .secs
    mov ecx, 1092
    xor edx, edx
    div ecx                        ; eax = minutes
    call print_num
    mov esi, msg_min
    call kprint
    ret
.secs:
    mov ecx, 18
    xor edx, edx
    div ecx                        ; eax = seconds
    call print_num
    mov esi, msg_sec
    call kprint
    ret
.panic:
    mov esi, msg_panic
    call kprint
    mov edx, 1                    ; EDX:EAX = 2^32, dividing always overflows
    xor eax, eax
    mov ebx, 1
    div ebx                       ; guaranteed #DE (divide overflow) -> triple fault
.reboot:
    call wait_64
    mov al, 0xFE
    out 0x64, al                   ; 8042 pulse reset line
.hang2:
    hlt
    jmp .hang2
.halt:
    mov esi, msg_halt
    call kprint
.hang3:
    hlt
    jmp .hang3

; ---------------- veq: cmdbuf equals zero-terminated word at edi? ----------------
veq:
    mov esi, cmdbuf
    xor edx, edx
.next:
    mov al, [esi + edx]
    mov ah, [edi + edx]
    or al, al
    jz .endword
    cmp al, ah
    jne .no
    inc edx
    jmp .next
.endword:
    mov ah, [edi + edx]
    or ah, ah
    jnz .no
    stc
    ret
.no:
    clc
    ret

; ---------------- VGA text console ----------------
kcls:
    mov edi, 0xB8000
    mov ecx, 80*25
    mov eax, 0x0720                ; attr 0x07 (grey on black) + space
.fill:
    mov [edi], ax
    add edi, 2
    dec ecx
    jnz .fill
    mov dword [cur_col], 0
    mov dword [cur_row], 0
    ret

kprint:                            ; esi → C string
    lodsb
    or al, al
    jz .done
    cmp al, 13
    je .cr
    cmp al, 10
    je .lf
    call kputc
    jmp kprint
.done:
    ret
.cr:                               ; CR: cursor to column 0, continue loop
    mov dword [cur_col], 0
    jmp kprint
.lf:                               ; LF: advance row via proper call
    call newline
    jmp kprint

newline:
    mov dword [cur_col], 0
    inc dword [cur_row]
    mov eax, [cur_row]
    cmp eax, 25
    jb .ok
    call kscroll
    mov dword [cur_row], 24
.ok:
    ret

kprompt:
    mov esi, msg_prompt
    call kprint
    ret

kputc:                             ; AL = char (ECX clobbered)
    push ecx
    mov ecx, [cur_row]
    imul ecx, 80
    add ecx, [cur_col]
    shl ecx, 1
    add ecx, 0xB8000
    mov ah, 0x07                   ; grey on black attr
    mov [ecx], ax
    inc dword [cur_col]
    cmp dword [cur_col], 80
    jb .ok
    mov dword [cur_col], 0
    call newline
.ok:
    pop ecx
    ret

kbs:                               ; erase char and step back
    mov eax, [cur_col]
    test eax, eax
    jz .edge
    dec dword [cur_col]
    mov ebx, [cur_row]
    imul ebx, 80
    add ebx, [cur_col]
    shl ebx, 1
    add ebx, 0xB8000
    mov word [ebx], 0x0720
    ret
.edge:
    ret

kscroll:
    mov esi, 0xB8000 + 160         ; row 1
    mov edi, 0xB8000               ; row 0
    mov ecx, 80*24
.copy:
    mov ax, [esi]
    mov [edi], ax
    inc esi
    inc edi
    dec ecx
    jnz .copy
    mov edi, 0xB8000 + 160*24
    mov ecx, 80
    mov ax, 0x0720
.clr:
    mov [edi], ax
    add edi, 2
    dec ecx
    jnz .clr
    ret

wait_64:
    in al, 0x64
    test al, 2
    jnz wait_64
    ret

print_num:                         ; eax → decimal
    push ebx
    push ecx
    push edi
    mov ebx, 10
    xor edi, edi
    test eax, eax
    jnz .divloop
    mov ax, '0'
    call kputc
    jmp .popdone
.divloop:
    xor edx, edx
    div ebx
    push edx
    inc edi
    test eax, eax
    jnz .divloop
.emit:
    pop eax
    add al, '0'
    call kputc
    dec edi
    jnz .emit
.popdone:
    pop edi
    pop ecx
    pop ebx
    ret

; ---------------- scancode → ASCII map (US layout) ----------------
scancode_map:                      ; indexed by make code, 0 = unmapped
    db 0,0                         ; 00-01 (Esc unmapped)
    db '1','2','3','4','5','6','7','8','9','0'      ; 02-0B
    db '-','=',0,0                                  ; 0C-0F (BS/tab handled)
    db 'q','w','e','r','t','y','u','i','o','p'      ; 10-19
    db '[',']',0                                   ; 1A-1C (1C enter)
    db 0                                           ; 1D ctrl
    db 'a','s','d','f','g','h','j','k','l'          ; 1E-26
    db ';',"'",'`'                                  ; 27-29
    db 0                                           ; 2A LShift
    db '\'                                         ; 2B
    db 'z','x','c','v','b','n','m'                  ; 2C-32
    db ',','.','/'                                 ; 33-35
    db 0                                           ; 36 RShift
    db '*'                                         ; 37
    db 0                                           ; 38 Alt
    db ' '                                         ; 39 Space
    db 0                                           ; 3A Caps
    db 0,0,0,0,0                                   ; 3B-3F
scancode_map_end:

; shifted layout (US), indexed by make code; 0 = unmapped
scancode_map_shift:
    db 0,0                                         ; 00-01
    db '!',34,'#','$','%','^','&','*','(',')'       ; 02-0B: ! @ # $ % ^ & * ( )
    db '_','+',0,0                                  ; 0C-0F
    db 'Q','W','E','R','T','Y','U','I','O','P'      ; 10-19
    db '{','}',0                                   ; 1A-1C
    db 0                                           ; 1D ctrl
    db 'A','S','D','F','G','H','J','K','L'          ; 1E-26
    db ':',34,'~'                                  ; 27-29  (0x28 double quote)
    db 0                                           ; 2A LShift
    db '|'                                         ; 2B
    db 'Z','X','C','V','B','N','M'                  ; 2C-32
    db '<','>','?'                                 ; 33-35
    db 0                                           ; 36 RShift
    db '*'                                         ; 37
    db 0                                           ; 38 Alt
    db ' '                                         ; 39 Space
    db 0                                           ; 3A Caps
    db 0,0,0,0,0                                   ; 3B-3F

; ---------------- data ----------------
cur_col:  dd 0
cur_row:  dd 0
keylen:   dd 0
shift_on: db 0
boot_ticks: dd 0
keybuf:   times 72 db 0
cmdbuf:   times 16 db 0
argptr:   dd 0

msg_banner: db "NexHigh Linux x86 kernel 0.1 'Halcyon' - native ring 0",13,10,0
msg_rings:  db "Protected mode: 32-bit, flat 4 GB, no paging. VGA/PS2 direct I/O.",13,10,0
msg_cpu:    db "CPU vendor: ",0
msg_hint:   db "Type 'help' for commands.",13,10,0
msg_help:   db "clear echo <text> ver about whoami uptime panic reboot halt",13,10,0
msg_ver:    db "nxsh-native 0.1 'Halcyon' | asm-only kernel, no libc, no BIOS calls past stage 1",13,10,0
msg_about:  db "MBR bootloader + flat-protected-mode kernel written in NASM. This is a real CPU executing real ring-0 code.",13,10,0
msg_whoami: db "root @ ring 0",13,10,0
msg_prompt: db "[root@nexhigh ~]# ",0
msg_unknown: db "nexsh: command not found: ",0
msg_min:    db " minute(s) up",13,10,0
msg_sec:    db " second(s) up",13,10,0
msg_panic:  db "invoking deliberate divide-by-zero #DE fault... goodbye",13,10,0
msg_halt:   db "halted. It is safe to close the window.",13,10,0

c_help:   db "help",0
c_clear:  db "clear",0
c_echo:   db "echo",0
c_ver:    db "ver",0
c_about:  db "about",0
c_whoami: db "whoami",0
c_uptime: db "uptime",0
c_panic:  db "panic",0
c_reboot: db "reboot",0
c_halt:   db "halt",0

; pad image to a comfortable load size (63 sectors + MBR = 64 sectors total)
times 64*512-($-$$) db 0
