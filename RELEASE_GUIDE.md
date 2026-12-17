# คู่มือการ Build และเผยแพร่ PyKNW Studio

คู่มือนี้อธิบายการติดตั้ง dependencies การทดสอบ และการสร้างไฟล์ติดตั้งสำหรับ Windows และ Linux

## 1. เตรียมสภาพแวดล้อม

ต้องติดตั้ง Node.js และ npm ก่อน จากนั้นเปิด Terminal ในโฟลเดอร์โปรเจกต์แล้วรัน:

```bash
npm install
```

## 2. รันโปรแกรมในโหมดพัฒนา

```bash
npm start
```

## 3. Build สำหรับ Windows

```bash
npm run dist -- --win
```

ไฟล์ติดตั้งจะอยู่ในโฟลเดอร์ `dist/` โดย Windows build จะรวม Python 3.11.9 และ Tcl/Tk ที่อยู่ใน `resources/python`

## 4. Build สำหรับ Linux

บน Linux:

```bash
npm run dist -- --linux AppImage
```

Linux build ใช้ `python3` จากระบบ ไม่ได้ฝัง Windows Python runtime ไว้ใน AppImage หากต้องการใช้ Tkinter ให้ติดตั้งแพ็กเกจ Tkinter ของดิสทริบิวชันด้วย เช่น `python3-tk` บน Debian/Ubuntu

## 5. เผยแพร่ Release ด้วยตนเอง

1. อัปเดตเลขเวอร์ชันใน `package.json`
2. แก้ไข `RELEASE_NOTES.md` ให้ตรงกับการเปลี่ยนแปลงจริง
3. Build แพลตฟอร์มที่ต้องการ แล้วตรวจสอบไฟล์ใน `dist/`
4. สร้าง GitHub Release และแนบไฟล์ติดตั้งด้วยตนเอง

**หมายเหตุ:** แอปไม่มีระบบตรวจสอบ ดาวน์โหลด หรือติดตั้งอัปเดตอัตโนมัติ ผู้ใช้ต้องดาวน์โหลด Release ใหม่และติดตั้งด้วยตนเอง

## 6. ตรวจสอบก่อนเผยแพร่

- ทดสอบเปิดไฟล์ `.py` และ `.pyknw`
- ทดสอบบันทึกไฟล์และเปิดไฟล์ที่แก้ไขจาก text editor ภายนอก
- ทดสอบรันโค้ด Python และคำสั่ง `input()`
- ทดสอบ Tkinter บนแพลตฟอร์มที่รองรับ
- ตรวจสอบว่า AppImage เปิดได้บน Linux และ Windows installer เปิดได้บน Windows
