; minimal probe: MBR -> protected mode -> print -> loop  (for v86 wedge debugging)
[org 0x7C00]
[bits 16]
CODE_SEG equ 0x08
DATA_SEG equ 0x10

start:
    cli
    xor ax, ax
    mov ds, ax
    mov es, ax
    mov ss, ax
    mov sp, 0x7C00
    sti
    mov [boot_drive], dl
    mov byte [0x500], dl

    ; read stage2: track0 head0 sectors 2..18 -> 0x7E00 (17 sectors) — enough for probe
    mov ah, 0x02
    mov al, 17
    mov ch, 0
    mov dh, 0
    mov cl, 2
    mov dl, [boot_drive]
    mov bx, 0x7E00
    int 0x13
    jc disk_error

    mov si, msg_rm
    xor bx, bx
    call rm_print

    ; A20 via port 0x92
    in al, 0x92
    or al, 2
    out 0x92, al

    ; protected mode
    cli
    lgdt [gdt_descriptor]
    mov eax, cr0
    or eax, 1
    mov cr0, eax
    jmp CODE_SEG:prot_start

disk_error:
    mov si, msg_diskerr
    xor bx, bx
    call rm_print
.die:
    hlt
    jmp .die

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

msg_rm:      db 13,10,"A: real mode ok",13,10,0
msg_diskerr: db "A: DISK READ FAILED",13,10,0

boot_drive: db 0

align 8
gdt:
    dq 0
    dq 0x00CF9A000000FFFF
    dq 0x00CF92000000FFFF
gdt_end:
gdt_descriptor:
    dw gdt_end - gdt - 1
    dd gdt

times 510-($-$$) db 0
dw 0xAA55

[bits 32]
prot_start:
    mov ax, DATA_SEG
    mov ds, ax
    mov es, ax
    mov ss, ax
    mov esp, 0x7C00

    ; cls
    mov edi, 0xB8000
    mov ecx, 80*25
    mov eax, 0x0720
.fill:
    mov [edi], ax
    add edi, 2
    dec ecx
    jnz .fill

    ; print "NX-PM-OK" at 0xB8000
    mov esi, msg_ok
    mov edi, 0xB8000
.next:
    lodsb
    or al, al
    jz .idle
    mov ah, 0x07
    mov [edi], ax
    add edi, 2
    jmp .next
.idle:
    hlt
    jmp .idle

msg_ok: db "NX-PM-OK",0

times 64*512-($-$$) db 0
