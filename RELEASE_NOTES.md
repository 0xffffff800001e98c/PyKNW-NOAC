# 📦 บันทึกการอัปเดต KNW-Py v1.3.3 (Release Notes)

### ✨ สิ่งที่เพิ่มเข้ามาใหม่และปรับปรุง (Updates & Improvements)

- 🧠 **ระบบแนะนำโค้ดอัตโนมัติสำหรับ Tkinter และ Python (Offline IntelliSense & Auto-Complete)**:
  - **แนะนำการ Import**: พิมพ์ `import tk` หรือ `from tkinter import ...` จะแนะนำโมดูล `tkinter`, `tkinter as tk`, `ttk`, `messagebox`, `filedialog`, `simpledialog`, `colorchooser`, `font`, `scrolledtext` และวิดเจ็ต/ค่าคงที่ทั้งหมดให้อัตโนมัติ
  - **แนะนำสมาชิกและเมธอดอัจฉริยะ (Type Inference)**: เมื่อพิมพ์ `tk.`, `ttk.`, `messagebox.` หรือเมธอดของตัวแปรที่สร้างจากวิดเจ็ต เช่น `root = tk.Tk()` -> `root.` หรือ `entry = tk.Entry(...)` -> `entry.` ระบบจะแนะนำเมธอดที่ตรงกับชนิดของวิดเจ็ตนั้นทันที (รองรับทั้งแบบฟังก์ชันและคลาส `self.`)
  - **แนะนำพารามิเตอร์ในวงเล็บ (Keyword Arguments)**: รองรับการแนะนำ option ของวิดเจ็ตและเลย์เอาต์ เช่น `text=`, `font=`, `bg=`, `fg=`, `command=`, `side=`, `fill=`, `padx=`, `pady=`, `row=`, `column=` ทั้งแบบบรรทัดเดียวและหลายบรรทัด
- 💡 **คำอธิบายภาษาไทยเมื่อชี้เมาส์และคำใบ้พารามิเตอร์ (Thai Hover Docs & Parameter Hints)**: เมื่อพิมพ์ `(` หรือ `,` จะแสดงรูปแบบพารามิเตอร์ของคำสั่ง และเมื่อนำเมาส์ชี้ที่คลาสหรือเมธอดของ Tkinter จะแสดงคำอธิบายการใช้งานเป็นภาษาไทย
- ⚡ **โค้ดเริ่มต้น Tkinter แบบรวดเร็ว (Starter Snippets)**: พิมพ์ `tkapp` หรือ `tkclass` แล้วกด Tab/Enter เพื่อสร้างโครงสร้างโปรแกรม GUI Tkinter พื้นฐานได้ทันที
