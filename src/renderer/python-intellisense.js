// KNW-Py Python & Tkinter IntelliSense Provider for Monaco Editor
// Provides offline, zero-latency auto-complete, signature help, and hover documentation
// tailored for Python and the built-in Tkinter / Tcl-Tk GUI toolkit.

(function (global) {
  'use strict';

  // ==========================================
  // 1. Common Widget & Layout Keyword Arguments
  // ==========================================
  const COMMON_WIDGET_KWARGS = [
    { name: 'bg', detail: 'str', doc: 'สีพื้นหลังของวิดเจ็ต เช่น "#18181b" หรือ "white"' },
    { name: 'background', detail: 'str', doc: 'สีพื้นหลังของวิดเจ็ต (เหมือน bg)' },
    { name: 'fg', detail: 'str', doc: 'สีตัวอักษร เช่น "#ffffff" หรือ "black"' },
    { name: 'foreground', detail: 'str', doc: 'สีตัวอักษร (เหมือน fg)' },
    { name: 'font', detail: 'tuple | Font', doc: 'รูปแบบตัวอักษร เช่น ("Segoe UI", 12, "bold")' },
    { name: 'width', detail: 'int', doc: 'ความกว้างของวิดเจ็ต' },
    { name: 'height', detail: 'int', doc: 'ความสูงของวิดเจ็ต' },
    { name: 'padx', detail: 'int', doc: 'ระยะห่างภายในแนวนอน (ซ้าย-ขวา)' },
    { name: 'pady', detail: 'int', doc: 'ระยะห่างภายในแนวตั้ง (บน-ล่าง)' },
    { name: 'bd', detail: 'int', doc: 'ความหนาของเส้นขอบ (borderwidth)' },
    { name: 'borderwidth', detail: 'int', doc: 'ความหนาของเส้นขอบ' },
    { name: 'relief', detail: 'str', doc: 'รูปแบบเส้นขอบ: "flat", "raised", "sunken", "groove", "ridge", "solid"' },
    { name: 'cursor', detail: 'str', doc: 'รูปแบบเมาส์เมื่อชี้ เช่น "hand2", "arrow", "xterm"' },
    { name: 'state', detail: 'str', doc: 'สถานะวิดเจ็ต: "normal", "disabled", "active", "readonly"' },
    { name: 'anchor', detail: 'str', doc: 'ตำแหน่งการจัดวางเนื้อหา: "n", "s", "e", "w", "center", "nw", "ne", "sw", "se"' },
    { name: 'highlightthickness', detail: 'int', doc: 'ความหนาเส้นไฮไลต์เมื่อโฟกัส' },
    { name: 'highlightbackground', detail: 'str', doc: 'สีขอบไฮไลต์เมื่อไม่ได้โฟกัส' },
    { name: 'highlightcolor', detail: 'str', doc: 'สีขอบไฮไลต์เมื่อโฟกัส' },
    { name: 'takefocus', detail: 'bool', doc: 'อนุญาตให้กด Tab มายังวิดเจ็ตนี้หรือไม่' }
  ];

  const TEXT_WIDGET_KWARGS = [
    { name: 'text', detail: 'str', doc: 'ข้อความที่จะแสดงบนวิดเจ็ต' },
    { name: 'textvariable', detail: 'StringVar', doc: 'ผูกข้อความกับตัวแปร StringVar ของ Tkinter' },
    { name: 'justify', detail: 'str', doc: 'การจัดแนวข้อความหลายบรรทัด: "left", "center", "right"' },
    { name: 'wraplength', detail: 'int', doc: 'ความกว้างสูงสุด (พิกเซล) ก่อนตัดขึ้นบรรทัดใหม่' },
    { name: 'image', detail: 'PhotoImage', doc: 'รูปภาพที่จะแสดงบนวิดเจ็ต' },
    { name: 'compound', detail: 'str', doc: 'การวางรูปคู่กับข้อความ: "top", "bottom", "left", "right", "center"' },
    { name: 'underline', detail: 'int', doc: 'ตำแหน่งตัวอักษรที่ต้องการขีดเส้นใต้' }
  ];

  const ACTIVE_COLOR_KWARGS = [
    { name: 'activebackground', detail: 'str', doc: 'สีพื้นหลังเมื่อเมาส์ชี้หรือกำลังกด' },
    { name: 'activeforeground', detail: 'str', doc: 'สีตัวอักษรเมื่อเมาส์ชี้หรือกำลังกด' },
    { name: 'disabledforeground', detail: 'str', doc: 'สีตัวอักษรเมื่อวิดเจ็ตอยู่ในสถานะ disabled' }
  ];

  const PACK_KWARGS = [
    { name: 'side', detail: 'str', doc: 'ด้านที่จัดวาง: tk.TOP, tk.BOTTOM, tk.LEFT, tk.RIGHT' },
    { name: 'fill', detail: 'str', doc: 'การขยายเต็มพื้นที่: tk.NONE, tk.X, tk.Y, tk.BOTH' },
    { name: 'expand', detail: 'bool', doc: 'ขยายรับพื้นที่ว่างที่เหลือหรือไม่ (True / False)' },
    { name: 'padx', detail: 'int | tuple', doc: 'ระยะห่างภายนอกแนวนอน (ซ้าย-ขวา)' },
    { name: 'pady', detail: 'int | tuple', doc: 'ระยะห่างภายนอกแนวตั้ง (บน-ล่าง)' },
    { name: 'ipadx', detail: 'int', doc: 'ระยะห่างภายในแนวนอน' },
    { name: 'ipady', detail: 'int', doc: 'ระยะห่างภายในแนวตั้ง' },
    { name: 'anchor', detail: 'str', doc: 'จุดยึดตำแหน่ง: "center", "n", "s", "e", "w", "nw", "ne", "sw", "se"' },
    { name: 'before', detail: 'Widget', doc: 'วางก่อนวิดเจ็ตที่ระบุ' },
    { name: 'after', detail: 'Widget', doc: 'วางหลังวิดเจ็ตที่ระบุ' }
  ];

  const GRID_KWARGS = [
    { name: 'row', detail: 'int', doc: 'หมายเลขแถว (เริ่มจาก 0)' },
    { name: 'column', detail: 'int', doc: 'หมายเลขคอลัมน์ (เริ่มจาก 0)' },
    { name: 'rowspan', detail: 'int', doc: 'จำนวนแถวที่รวมช่อง' },
    { name: 'columnspan', detail: 'int', doc: 'จำนวนคอลัมน์ที่รวมช่อง' },
    { name: 'sticky', detail: 'str', doc: 'ยึดติดขอบช่องตาราง เช่น "nsew", "ew", "w", "e"' },
    { name: 'padx', detail: 'int | tuple', doc: 'ระยะห่างภายนอกแนวนอน' },
    { name: 'pady', detail: 'int | tuple', doc: 'ระยะห่างภายนอกแนวตั้ง' },
    { name: 'ipadx', detail: 'int', doc: 'ระยะห่างภายในแนวนอน' },
    { name: 'ipady', detail: 'int', doc: 'ระยะห่างภายในแนวตั้ง' }
  ];

  const PLACE_KWARGS = [
    { name: 'x', detail: 'int', doc: 'พิกัดแนวนอน (พิกเซล)' },
    { name: 'y', detail: 'int', doc: 'พิกัดแนวตั้ง (พิกเซล)' },
    { name: 'relx', detail: 'float', doc: 'ตำแหน่งแนวนอนแบบสัดส่วน (0.0 ถึง 1.0)' },
    { name: 'rely', detail: 'float', doc: 'ตำแหน่งแนวตั้งแบบสัดส่วน (0.0 ถึง 1.0)' },
    { name: 'width', detail: 'int', doc: 'ความกว้างแบบพิกเซล' },
    { name: 'height', detail: 'int', doc: 'ความสูงแบบพิกเซล' },
    { name: 'relwidth', detail: 'float', doc: 'ความกว้างแบบสัดส่วน (0.0 ถึง 1.0)' },
    { name: 'relheight', detail: 'float', doc: 'ความสูงแบบสัดส่วน (0.0 ถึง 1.0)' },
    { name: 'anchor', detail: 'str', doc: 'จุดอ้างอิงตำแหน่ง เช่น "nw", "center"' }
  ];

  const CANVAS_SHAPE_KWARGS = [
    { name: 'fill', detail: 'str', doc: 'สีพื้นภายในรูปทรง' },
    { name: 'outline', detail: 'str', doc: 'สีเส้นขอบของรูปทรง' },
    { name: 'width', detail: 'float', doc: 'ความหนาของเส้นขอบ' },
    { name: 'dash', detail: 'tuple', doc: 'รูปแบบเส้นประ เช่น (4, 2)' },
    { name: 'tags', detail: 'str | tuple', doc: 'ชื่อแท็กสำหรับอ้างอิงวัตถุบน Canvas' },
    { name: 'activefill', detail: 'str', doc: 'สีพื้นเมื่อเมาส์ชี้' },
    { name: 'activeoutline', detail: 'str', doc: 'สีเส้นขอบเมื่อเมาส์ชี้' },
    { name: 'state', detail: 'str', doc: 'สถานะวัตถุ: "normal", "disabled", "hidden"' }
  ];

  const MENU_ITEM_KWARGS = [
    { name: 'label', detail: 'str', doc: 'ข้อความชื่อเมนู' },
    { name: 'command', detail: 'callable', doc: 'ฟังก์ชันที่จะเรียกเมื่อคลิกเมนู' },
    { name: 'accelerator', detail: 'str', doc: 'ข้อความปุ่มลัดที่แสดงด้านขวา เช่น "Ctrl+S"' },
    { name: 'menu', detail: 'Menu', doc: 'เมนูย่อยสำหรับ add_cascade' },
    { name: 'variable', detail: 'Variable', doc: 'ตัวแปรสำหรับ checkbutton/radiobutton ในเมนู' },
    { name: 'value', detail: 'any', doc: 'ค่าของตัวเลือก radiobutton ในเมนู' },
    { name: 'underline', detail: 'int', doc: 'ตำแหน่งตัวอักษรที่ขีดเส้นใต้' },
    { name: 'state', detail: 'str', doc: 'สถานะเมนู: "normal", "disabled", "active"' }
  ];

  const FILEDIALOG_KWARGS = [
    { name: 'title', detail: 'str', doc: 'ชื่อหัวข้อหน้าต่างเลือกไฟล์' },
    { name: 'initialdir', detail: 'str', doc: 'โฟลเดอร์เริ่มต้นที่เปิด' },
    { name: 'initialfile', detail: 'str', doc: 'ชื่อไฟล์เริ่มต้น' },
    { name: 'filetypes', detail: 'list[tuple]', doc: 'ตัวกรองนามสกุลไฟล์ เช่น [("Python Files", "*.py"), ("All Files", "*.*")]' },
    { name: 'defaultextension', detail: 'str', doc: 'นามสกุลไฟล์เริ่มต้น เช่น ".txt"' },
    { name: 'parent', detail: 'Widget', doc: 'หน้าต่างแม่ของ Dialog' }
  ];

  const MESSAGEBOX_KWARGS = [
    { name: 'title', detail: 'str', doc: 'หัวข้อของกล่องข้อความ' },
    { name: 'message', detail: 'str', doc: 'เนื้อหาข้อความแจ้งเตือน' },
    { name: 'detail', detail: 'str', doc: 'รายละเอียดเพิ่มเติมด้านล่างข้อความหลัก' },
    { name: 'icon', detail: 'str', doc: 'ไอคอน: "info", "warning", "error", "question"' },
    { name: 'parent', detail: 'Widget', doc: 'หน้าต่างแม่ของกล่องข้อความ' }
  ];

  const WIDGET_SPECIFIC_KWARGS = {
    Label: [...TEXT_WIDGET_KWARGS, ...COMMON_WIDGET_KWARGS],
    Message: [...TEXT_WIDGET_KWARGS, { name: 'aspect', detail: 'int', doc: 'อัตราส่วนความกว้างต่อความสูง' }, ...COMMON_WIDGET_KWARGS],
    Button: [
      { name: 'text', detail: 'str', doc: 'ข้อความบนปุ่มกด' },
      { name: 'command', detail: 'callable', doc: 'ฟังก์ชันที่จะทำงานเมื่อกดปุ่ม' },
      ...TEXT_WIDGET_KWARGS.filter(k => k.name !== 'text'),
      ...ACTIVE_COLOR_KWARGS,
      { name: 'overrelief', detail: 'str', doc: 'รูปแบบเส้นขอบเมื่อเมาส์ชี้' },
      { name: 'default', detail: 'str', doc: 'สถานะปุ่มเริ่มต้น: "normal", "active", "disabled"' },
      ...COMMON_WIDGET_KWARGS
    ],
    Entry: [
      { name: 'textvariable', detail: 'StringVar', doc: 'ผูกค่าในช่องกรอกกับตัวแปร StringVar' },
      { name: 'show', detail: 'str', doc: 'อักขระแทนข้อความ เช่น "*" สำหรับช่องรหัสผ่าน' },
      { name: 'justify', detail: 'str', doc: 'การจัดแนวข้อความ: "left", "center", "right"' },
      { name: 'insertbackground', detail: 'str', doc: 'สีเคอร์เซอร์พิมพ์ข้อความ' },
      { name: 'selectbackground', detail: 'str', doc: 'สีพื้นหลังข้อความที่ถูกเลือก' },
      { name: 'selectforeground', detail: 'str', doc: 'สีตัวอักษรข้อความที่ถูกเลือก' },
      { name: 'readonlybackground', detail: 'str', doc: 'สีพื้นหลังเมื่อ state="readonly"' },
      { name: 'validate', detail: 'str', doc: 'จังหวะการตรวจสอบข้อมูล: "none", "focus", "key", "all"' },
      { name: 'validatecommand', detail: 'tuple', doc: 'ฟังก์ชันตรวจสอบความถูกต้องของข้อมูล' },
      ...COMMON_WIDGET_KWARGS
    ],
    Text: [
      { name: 'wrap', detail: 'str', doc: 'การตัดบรรทัด: "none", "char", "word"' },
      { name: 'undo', detail: 'bool', doc: 'เปิดใช้งาน Undo/Redo (True / False)' },
      { name: 'maxundo', detail: 'int', doc: 'จำนวนครั้งสูงสุดของ Undo' },
      { name: 'insertbackground', detail: 'str', doc: 'สีเคอร์เซอร์พิมพ์ข้อความ' },
      { name: 'selectbackground', detail: 'str', doc: 'สีพื้นหลังข้อความที่เลือก' },
      { name: 'yscrollcommand', detail: 'callable', doc: 'เชื่อมกับแถบเลื่อนแนวตั้ง (Scrollbar.set)' },
      { name: 'xscrollcommand', detail: 'callable', doc: 'เชื่อมกับแถบเลื่อนแนวนอน (Scrollbar.set)' },
      { name: 'spacing1', detail: 'int', doc: 'ระยะห่างเหนือย่อหน้า' },
      { name: 'spacing2', detail: 'int', doc: 'ระยะห่างระหว่างบรรทัดที่ตัดคำ' },
      { name: 'spacing3', detail: 'int', doc: 'ระยะห่างใต้ย่อหน้า' },
      ...COMMON_WIDGET_KWARGS
    ],
    ScrolledText: [
      { name: 'wrap', detail: 'str', doc: 'การตัดบรรทัด: "none", "char", "word"' },
      { name: 'undo', detail: 'bool', doc: 'เปิดใช้งาน Undo/Redo (True / False)' },
      ...COMMON_WIDGET_KWARGS
    ],
    Frame: [...COMMON_WIDGET_KWARGS],
    LabelFrame: [
      { name: 'text', detail: 'str', doc: 'ข้อความหัวข้อบนกรอบ' },
      { name: 'labelanchor', detail: 'str', doc: 'ตำแหน่งหัวข้อบนกรอบ เช่น "nw", "n", "ne"' },
      ...COMMON_WIDGET_KWARGS
    ],
    Canvas: [
      { name: 'scrollregion', detail: 'tuple', doc: 'ขอบเขตพื้นที่เลื่อน (x1, y1, x2, y2)' },
      { name: 'yscrollcommand', detail: 'callable', doc: 'เชื่อมกับ Scrollbar แนวตั้ง' },
      { name: 'xscrollcommand', detail: 'callable', doc: 'เชื่อมกับ Scrollbar แนวนอน' },
      ...COMMON_WIDGET_KWARGS
    ],
    Checkbutton: [
      { name: 'text', detail: 'str', doc: 'ข้อความข้างช่องทำเครื่องหมาย' },
      { name: 'variable', detail: 'IntVar | BooleanVar', doc: 'ตัวแปรเก็บสถานะติ๊กถูก' },
      { name: 'onvalue', detail: 'any', doc: 'ค่าเมื่อถูกติ๊กเลือก (ค่าเริ่มต้น 1)' },
      { name: 'offvalue', detail: 'any', doc: 'ค่าเมื่อไม่ถูกติ๊กเลือก (ค่าเริ่มต้น 0)' },
      { name: 'command', detail: 'callable', doc: 'ฟังก์ชันที่จะทำงานเมื่อคลิกเปลี่ยนสถานะ' },
      { name: 'selectcolor', detail: 'str', doc: 'สีภายในช่องทำเครื่องหมาย' },
      ...ACTIVE_COLOR_KWARGS,
      ...COMMON_WIDGET_KWARGS
    ],
    Radiobutton: [
      { name: 'text', detail: 'str', doc: 'ข้อความตัวเลือก' },
      { name: 'variable', detail: 'IntVar | StringVar', doc: 'ตัวแปรกลุ่มร่วมของ Radiobutton' },
      { name: 'value', detail: 'any', doc: 'ค่าประจำตัวเลือกนี้' },
      { name: 'command', detail: 'callable', doc: 'ฟังก์ชันที่จะทำงานเมื่อเลือก' },
      { name: 'selectcolor', detail: 'str', doc: 'สีจุดวงกลมเมื่อเลือก' },
      ...ACTIVE_COLOR_KWARGS,
      ...COMMON_WIDGET_KWARGS
    ],
    Listbox: [
      { name: 'selectmode', detail: 'str', doc: 'โหมดการเลือก: "single", "browse", "multiple", "extended"' },
      { name: 'listvariable', detail: 'StringVar', doc: 'ตัวแปรผูกกับรายการทั้งหมด' },
      { name: 'exportselection', detail: 'bool', doc: 'คงสถานะการเลือกเมื่อสลับวิดเจ็ต (False แนะนำ)' },
      { name: 'selectbackground', detail: 'str', doc: 'สีพื้นหลังแถวที่เลือก' },
      { name: 'selectforeground', detail: 'str', doc: 'สีตัวอักษรแถวที่เลือก' },
      { name: 'yscrollcommand', detail: 'callable', doc: 'เชื่อมกับ Scrollbar แนวตั้ง' },
      ...COMMON_WIDGET_KWARGS
    ],
    Scrollbar: [
      { name: 'orient', detail: 'str', doc: 'ทิศทาง: tk.VERTICAL หรือ tk.HORIZONTAL' },
      { name: 'command', detail: 'callable', doc: 'ฟังก์ชันเลื่อนของวิดเจ็ต เช่น text.yview' },
      ...COMMON_WIDGET_KWARGS
    ],
    Scale: [
      { name: 'from_', detail: 'float', doc: 'ค่าต่ำสุดของแถบเลื่อน' },
      { name: 'to', detail: 'float', doc: 'ค่าสูงสุดของแถบเลื่อน' },
      { name: 'orient', detail: 'str', doc: 'ทิศทาง: tk.HORIZONTAL หรือ tk.VERTICAL' },
      { name: 'resolution', detail: 'float', doc: 'ความละเอียดการเพิ่มลดแต่ละขั้น' },
      { name: 'length', detail: 'int', doc: 'ความยาวแถบเลื่อน (พิกเซล)' },
      { name: 'label', detail: 'str', doc: 'ข้อความกำกับแถบเลื่อน' },
      { name: 'variable', detail: 'DoubleVar | IntVar', doc: 'ตัวแปรเก็บค่าปัจจุบัน' },
      { name: 'command', detail: 'callable', doc: 'ฟังก์ชันรับค่าใหม่เมื่อเลื่อน' },
      { name: 'showvalue', detail: 'bool', doc: 'แสดงตัวเลขค่าปัจจุบันหรือไม่' },
      { name: 'tickinterval', detail: 'float', doc: 'ระยะห่างขีดบอกค่า' },
      ...COMMON_WIDGET_KWARGS
    ],
    Spinbox: [
      { name: 'from_', detail: 'float', doc: 'ค่าต่ำสุด' },
      { name: 'to', detail: 'float', doc: 'ค่าสูงสุด' },
      { name: 'increment', detail: 'float', doc: 'ค่าที่เพิ่ม/ลดต่อการกดปุ่ม' },
      { name: 'values', detail: 'tuple | list', doc: 'รายการตัวเลือกที่กำหนดเอง' },
      { name: 'textvariable', detail: 'StringVar', doc: 'ตัวแปรเก็บค่าที่แสดง' },
      { name: 'command', detail: 'callable', doc: 'ฟังก์ชันเมื่อค่าเปลี่ยน' },
      { name: 'wrap', detail: 'bool', doc: 'วนกลับไปค่าแรกเมื่อถึงค่าสุดท้าย' },
      ...COMMON_WIDGET_KWARGS
    ],
    Menu: [
      { name: 'tearoff', detail: 'bool', doc: 'กำหนด False เพื่อซ่อนเส้นประดึงเมนูออก' },
      ...ACTIVE_COLOR_KWARGS,
      ...COMMON_WIDGET_KWARGS
    ],
    Toplevel: [
      { name: 'menu', detail: 'Menu', doc: 'แถบเมนูของหน้าต่างย่อย' },
      ...COMMON_WIDGET_KWARGS
    ],
    PhotoImage: [
      { name: 'file', detail: 'str', doc: 'พาธไฟล์รูปภาพ (.png, .gif, .ppm, .pgm)' },
      { name: 'data', detail: 'str | bytes', doc: 'ข้อมูลรูปภาพแบบ base64 หรือ bytes' },
      { name: 'width', detail: 'int', doc: 'ความกว้างรูปภาพ' },
      { name: 'height', detail: 'int', doc: 'ความสูงรูปภาพ' }
    ],
    Combobox: [
      { name: 'values', detail: 'list | tuple', doc: 'รายการตัวเลือกใน Dropdown' },
      { name: 'textvariable', detail: 'StringVar', doc: 'ตัวแปรเก็บค่าที่เลือก' },
      { name: 'state', detail: 'str', doc: '"normal", "readonly" (ห้ามพิมพ์เอง), "disabled"' },
      { name: 'width', detail: 'int', doc: 'ความกว้าง (จำนวนตัวอักษร)' },
      { name: 'font', detail: 'tuple', doc: 'รูปแบบตัวอักษร' },
      { name: 'justify', detail: 'str', doc: 'การจัดแนวข้อความ: "left", "center", "right"' }
    ],
    Treeview: [
      { name: 'columns', detail: 'tuple', doc: 'ชื่อรหัสคอลัมน์ เช่น ("name", "score")' },
      { name: 'show', detail: 'str', doc: 'ส่วนที่แสดง เช่น "headings" (ซ่อนคอลัมน์ #0) หรือ "tree headings"' },
      { name: 'height', detail: 'int', doc: 'จำนวนแถวที่แสดง' },
      { name: 'selectmode', detail: 'str', doc: '"browse", "extended", "none"' },
      { name: 'yscrollcommand', detail: 'callable', doc: 'เชื่อมกับ Scrollbar แนวตั้ง' },
      { name: 'xscrollcommand', detail: 'callable', doc: 'เชื่อมกับ Scrollbar แนวนอน' }
    ],
    Progressbar: [
      { name: 'orient', detail: 'str', doc: 'ทิศทาง: "horizontal" หรือ "vertical"' },
      { name: 'length', detail: 'int', doc: 'ความยาวแถบความคืบหน้า (พิกเซล)' },
      { name: 'mode', detail: 'str', doc: '"determinate" (รู้ค่าสูงสุด) หรือ "indeterminate" (วิ่งไปมา)' },
      { name: 'maximum', detail: 'float', doc: 'ค่าสูงสุด (ค่าเริ่มต้น 100)' },
      { name: 'value', detail: 'float', doc: 'ค่าความคืบหน้าปัจจุบัน' },
      { name: 'variable', detail: 'DoubleVar | IntVar', doc: 'ตัวแปรควบคุมค่าความคืบหน้า' }
    ],
    Notebook: [
      { name: 'width', detail: 'int', doc: 'ความกว้างของกล่องแท็บ' },
      { name: 'height', detail: 'int', doc: 'ความสูงของกล่องแท็บ' },
      { name: 'padding', detail: 'int | tuple', doc: 'ระยะขอบภายใน' }
    ],
    Font: [
      { name: 'family', detail: 'str', doc: 'ชื่อฟอนต์ เช่น "Segoe UI", "Tahoma", "Consolas"' },
      { name: 'size', detail: 'int', doc: 'ขนาดตัวอักษร (หน่วย point)' },
      { name: 'weight', detail: 'str', doc: 'ความหนา: "normal" หรือ "bold"' },
      { name: 'slant', detail: 'str', doc: 'ความเอียง: "roman" หรือ "italic"' },
      { name: 'underline', detail: 'bool', doc: 'ขีดเส้นใต้ (True / False)' },
      { name: 'overstrike', detail: 'bool', doc: 'ขีดฆ่า (True / False)' }
    ],
    pack: PACK_KWARGS,
    pack_configure: PACK_KWARGS,
    grid: GRID_KWARGS,
    grid_configure: GRID_KWARGS,
    place: PLACE_KWARGS,
    place_configure: PLACE_KWARGS,
    configure: [...TEXT_WIDGET_KWARGS, ...COMMON_WIDGET_KWARGS, { name: 'command', detail: 'callable', doc: 'ฟังก์ชันที่จะทำงาน' }, { name: 'menu', detail: 'Menu', doc: 'กำหนดแถบเมนูให้หน้าต่าง' }],
    config: [...TEXT_WIDGET_KWARGS, ...COMMON_WIDGET_KWARGS, { name: 'command', detail: 'callable', doc: 'ฟังก์ชันที่จะทำงาน' }, { name: 'menu', detail: 'Menu', doc: 'กำหนดแถบเมนูให้หน้าต่าง' }],
    create_rectangle: CANVAS_SHAPE_KWARGS,
    create_oval: CANVAS_SHAPE_KWARGS,
    create_polygon: [...CANVAS_SHAPE_KWARGS, { name: 'smooth', detail: 'bool', doc: 'ทำมุมโค้งเรียบ' }],
    create_arc: [...CANVAS_SHAPE_KWARGS, { name: 'start', detail: 'float', doc: 'มุมเริ่มต้น (องศา)' }, { name: 'extent', detail: 'float', doc: 'ขนาดมุมที่วาด (องศา)' }, { name: 'style', detail: 'str', doc: '"pieslice", "chord", "arc"' }],
    create_line: [
      { name: 'fill', detail: 'str', doc: 'สีของเส้น' },
      { name: 'width', detail: 'float', doc: 'ความหนาของเส้น' },
      { name: 'arrow', detail: 'str', doc: 'หัวลูกศร: "none", "first", "last", "both"' },
      { name: 'dash', detail: 'tuple', doc: 'รูปแบบเส้นประ เช่น (4, 2)' },
      { name: 'smooth', detail: 'bool', doc: 'วาดเป็นเส้นโค้งเรียบ' },
      { name: 'tags', detail: 'str | tuple', doc: 'แท็กอ้างอิงเส้น' }
    ],
    create_text: [
      { name: 'text', detail: 'str', doc: 'ข้อความที่จะวาดบน Canvas' },
      { name: 'fill', detail: 'str', doc: 'สีของตัวอักษร' },
      { name: 'font', detail: 'tuple | Font', doc: 'รูปแบบตัวอักษร เช่น ("Segoe UI", 12)' },
      { name: 'anchor', detail: 'str', doc: 'จุดยึดข้อความ เช่น "center", "nw"' },
      { name: 'justify', detail: 'str', doc: 'การจัดแนว: "left", "center", "right"' },
      { name: 'width', detail: 'int', doc: 'ความกว้างสูงสุดก่อนตัดบรรทัด' },
      { name: 'tags', detail: 'str | tuple', doc: 'แท็กอ้างอิงข้อความ' }
    ],
    create_image: [
      { name: 'image', detail: 'PhotoImage', doc: 'อ็อบเจกต์รูปภาพ PhotoImage' },
      { name: 'anchor', detail: 'str', doc: 'จุดยึดรูปภาพ เช่น "nw", "center"' },
      { name: 'tags', detail: 'str | tuple', doc: 'แท็กอ้างอิงรูปภาพ' }
    ],
    add_command: MENU_ITEM_KWARGS,
    add_cascade: MENU_ITEM_KWARGS,
    add_checkbutton: MENU_ITEM_KWARGS,
    add_radiobutton: MENU_ITEM_KWARGS,
    showinfo: MESSAGEBOX_KWARGS,
    showwarning: MESSAGEBOX_KWARGS,
    showerror: MESSAGEBOX_KWARGS,
    askquestion: MESSAGEBOX_KWARGS,
    askokcancel: MESSAGEBOX_KWARGS,
    askyesno: MESSAGEBOX_KWARGS,
    askyesnocancel: MESSAGEBOX_KWARGS,
    askretrycancel: MESSAGEBOX_KWARGS,
    askopenfilename: FILEDIALOG_KWARGS,
    askopenfilenames: FILEDIALOG_KWARGS,
    asksaveasfilename: FILEDIALOG_KWARGS,
    askdirectory: [
      { name: 'title', detail: 'str', doc: 'ชื่อหัวข้อหน้าต่างเลือกโฟลเดอร์' },
      { name: 'initialdir', detail: 'str', doc: 'โฟลเดอร์เริ่มต้น' },
      { name: 'mustexist', detail: 'bool', doc: 'บังคับให้เลือกเฉพาะโฟลเดอร์ที่มีอยู่จริง' },
      { name: 'parent', detail: 'Widget', doc: 'หน้าต่างแม่' }
    ]
  };

  // ==========================================
  // 2. Module Definitions (tkinter & submodules)
  // ==========================================
  const TKINTER_MEMBERS = [
    // Core Windows & Containers
    { name: 'Tk', kind: 'Class', sig: 'Tk(screenName=None, baseName=None, className="Tk")', doc: 'สร้างหน้าต่างหลัก (Root Window) ของโปรแกรม GUI Tkinter' },
    { name: 'Toplevel', kind: 'Class', sig: 'Toplevel(master=None, **options)', doc: 'สร้างหน้าต่างย่อยใหม่แยกจากหน้าต่างหลัก' },
    { name: 'Frame', kind: 'Class', sig: 'Frame(master=None, **options)', doc: 'กรอบภาชนะสำหรับจัดกลุ่มและจัดวางวิดเจ็ตอื่นๆ' },
    { name: 'LabelFrame', kind: 'Class', sig: 'LabelFrame(master=None, text="", **options)', doc: 'กรอบจัดกลุ่มวิดเจ็ตพร้อมป้ายชื่อหัวข้อบนเส้นขอบ' },
    { name: 'PanedWindow', kind: 'Class', sig: 'PanedWindow(master=None, orient="horizontal", **options)', doc: 'หน้าต่างแบ่งโซนที่ผู้ใช้ลากปรับขนาดพื้นที่ได้' },

    // Basic Widgets
    { name: 'Label', kind: 'Class', sig: 'Label(master=None, text="", **options)', doc: 'ป้ายแสดงข้อความหรือรูปภาพ' },
    { name: 'Button', kind: 'Class', sig: 'Button(master=None, text="", command=None, **options)', doc: 'ปุ่มกดที่เรียกฟังก์ชันเมื่อผู้ใช้คลิก' },
    { name: 'Entry', kind: 'Class', sig: 'Entry(master=None, textvariable=None, **options)', doc: 'ช่องกรอกข้อความบรรทัดเดียว' },
    { name: 'Text', kind: 'Class', sig: 'Text(master=None, width=40, height=10, **options)', doc: 'กล่องข้อความแบบหลายบรรทัด' },
    { name: 'Canvas', kind: 'Class', sig: 'Canvas(master=None, width=300, height=200, **options)', doc: 'ผืนผ้าใบสำหรับวาดรูปทรง เส้น ข้อความ และรูปภาพ' },
    { name: 'Checkbutton', kind: 'Class', sig: 'Checkbutton(master=None, text="", variable=None, **options)', doc: 'ช่องทำเครื่องหมายติ๊กถูก (เลือกได้หลายรายการ)' },
    { name: 'Radiobutton', kind: 'Class', sig: 'Radiobutton(master=None, text="", variable=None, value=0, **options)', doc: 'ปุ่มตัวเลือกแบบวงกลม (เลือกได้หนึ่งรายการในกลุ่ม)' },
    { name: 'Listbox', kind: 'Class', sig: 'Listbox(master=None, selectmode="browse", **options)', doc: 'กล่องแสดงรายการข้อความให้ผู้ใช้คลิกเลือก' },
    { name: 'Scrollbar', kind: 'Class', sig: 'Scrollbar(master=None, orient="vertical", command=None, **options)', doc: 'แถบเลื่อนสำหรับใช้งานร่วมกับ Text, Listbox หรือ Canvas' },
    { name: 'Scale', kind: 'Class', sig: 'Scale(master=None, from_=0, to=100, orient="horizontal", **options)', doc: 'แถบเลื่อน (Slider) สำหรับเลือกค่าตัวเลข' },
    { name: 'Spinbox', kind: 'Class', sig: 'Spinbox(master=None, from_=0, to=10, **options)', doc: 'ช่องตัวเลขหรือข้อความพร้อมปุ่มลูกศรขึ้น-ลง' },
    { name: 'Menu', kind: 'Class', sig: 'Menu(master=None, tearoff=False, **options)', doc: 'แถบเมนูด้านบนหน้าต่างหรือเมนูคลิกขวา' },
    { name: 'Menubutton', kind: 'Class', sig: 'Menubutton(master=None, text="", **options)', doc: 'ปุ่มที่กดแล้วแสดงรายการเมนูย่อย' },
    { name: 'OptionMenu', kind: 'Class', sig: 'OptionMenu(master, variable, value, *values)', doc: 'เมนูดรอปดาวน์สำหรับเลือกค่าจากรายการ' },
    { name: 'Message', kind: 'Class', sig: 'Message(master=None, text="", **options)', doc: 'ป้ายข้อความหลายบรรทัดที่ตัดบรรทัดอัตโนมัติ' },

    // Images & Tkinter Variables
    { name: 'PhotoImage', kind: 'Class', sig: 'PhotoImage(file="", data=None)', doc: 'โหลดรูปภาพ (.png, .gif) เพื่อนำไปแสดงบน Label, Button หรือ Canvas' },
    { name: 'BitmapImage', kind: 'Class', sig: 'BitmapImage(file="")', doc: 'โหลดรูปภาพขาวดำแบบ XBM' },
    { name: 'StringVar', kind: 'Class', sig: 'StringVar(master=None, value="")', doc: 'ตัวแปร Tkinter เก็บข้อความแบบอัปเดตวิดเจ็ตอัตโนมัติ' },
    { name: 'IntVar', kind: 'Class', sig: 'IntVar(master=None, value=0)', doc: 'ตัวแปร Tkinter เก็บเลขจำนวนเต็มแบบอัปเดตวิดเจ็ตอัตโนมัติ' },
    { name: 'DoubleVar', kind: 'Class', sig: 'DoubleVar(master=None, value=0.0)', doc: 'ตัวแปร Tkinter เก็บเลขทศนิยมแบบอัปเดตวิดเจ็ตอัตโนมัติ' },
    { name: 'BooleanVar', kind: 'Class', sig: 'BooleanVar(master=None, value=False)', doc: 'ตัวแปร Tkinter เก็บค่าจริง/เท็จ (True/False)' },
    { name: 'Event', kind: 'Class', sig: 'Event', doc: 'อ็อบเจกต์ข้อมูลเหตุการณ์ที่ส่งเข้าฟังก์ชัน bind()' },
    { name: 'TclError', kind: 'Class', sig: 'TclError', doc: 'ข้อยกเว้น (Exception) ที่เกิดจาก Tcl/Tk' },

    // Submodules
    { name: 'ttk', kind: 'Module', sig: 'tkinter.ttk', doc: 'โมดูลวิดเจ็ตธีมสมัยใหม่ (Combobox, Treeview, Notebook, Progressbar ฯลฯ)' },
    { name: 'messagebox', kind: 'Module', sig: 'tkinter.messagebox', doc: 'โมดูลกล่องข้อความแจ้งเตือนและกล่องยืนยัน (showinfo, askyesno ฯลฯ)' },
    { name: 'filedialog', kind: 'Module', sig: 'tkinter.filedialog', doc: 'โมดูลหน้าต่างเลือกเปิด/บันทึกไฟล์และเลือกโฟลเดอร์' },
    { name: 'simpledialog', kind: 'Module', sig: 'tkinter.simpledialog', doc: 'โมดูลกล่องป๊อปอัปรับค่าข้อความหรือตัวเลข' },
    { name: 'colorchooser', kind: 'Module', sig: 'tkinter.colorchooser', doc: 'โมดูลหน้าต่างเลือกสี (askcolor)' },
    { name: 'font', kind: 'Module', sig: 'tkinter.font', doc: 'โมดูลจัดการรูปแบบฟอนต์ (Font, families)' },
    { name: 'scrolledtext', kind: 'Module', sig: 'tkinter.scrolledtext', doc: 'โมดูลกล่องข้อความ Text ที่มี Scrollbar ในตัว' },

    // Constants
    { name: 'TOP', kind: 'Constant', doc: 'ค่าคงที่ "top" สำหรับการจัดวางด้านบน' },
    { name: 'BOTTOM', kind: 'Constant', doc: 'ค่าคงที่ "bottom" สำหรับการจัดวางด้านล่าง' },
    { name: 'LEFT', kind: 'Constant', doc: 'ค่าคงที่ "left" สำหรับการจัดวางด้านซ้าย' },
    { name: 'RIGHT', kind: 'Constant', doc: 'ค่าคงที่ "right" สำหรับการจัดวางด้านขวา' },
    { name: 'BOTH', kind: 'Constant', doc: 'ค่าคงที่ "both" ขยายเต็มทั้งแนวนอนและแนวตั้ง' },
    { name: 'X', kind: 'Constant', doc: 'ค่าคงที่ "x" ขยายเต็มแนวนอน' },
    { name: 'Y', kind: 'Constant', doc: 'ค่าคงที่ "y" ขยายเต็มแนวตั้ง' },
    { name: 'NONE', kind: 'Constant', doc: 'ค่าคงที่ "none" ไม่ขยายขนาด' },
    { name: 'END', kind: 'Constant', doc: 'ค่าคงที่ "end" ตำแหน่งท้ายสุดของข้อความหรือรายการ' },
    { name: 'INSERT', kind: 'Constant', doc: 'ค่าคงที่ "insert" ตำแหน่งเคอร์เซอร์ปัจจุบัน' },
    { name: 'CENTER', kind: 'Constant', doc: 'ค่าคงที่ "center" จัดกึ่งกลาง' },
    { name: 'N', kind: 'Constant', doc: 'ทิศเหนือ (ด้านบน)' },
    { name: 'S', kind: 'Constant', doc: 'ทิศใต้ (ด้านล่าง)' },
    { name: 'E', kind: 'Constant', doc: 'ทิศตะวันออก (ด้านขวา)' },
    { name: 'W', kind: 'Constant', doc: 'ทิศตะวันตก (ด้านซ้าย)' },
    { name: 'NE', kind: 'Constant', doc: 'มุมขวาบน' },
    { name: 'NW', kind: 'Constant', doc: 'มุมซ้ายบน' },
    { name: 'SE', kind: 'Constant', doc: 'มุมขวาล่าง' },
    { name: 'SW', kind: 'Constant', doc: 'มุมซ้ายล่าง' },
    { name: 'NSEW', kind: 'Constant', doc: 'ยึดติดทั้ง 4 ด้าน (บน ล่าง ซ้าย ขวา)' },
    { name: 'HORIZONTAL', kind: 'Constant', doc: 'ค่าคงที่ "horizontal" ทิศทางแนวนอน' },
    { name: 'VERTICAL', kind: 'Constant', doc: 'ค่าคงที่ "vertical" ทิศทางแนวตั้ง' },
    { name: 'NORMAL', kind: 'Constant', doc: 'ค่าคงที่ "normal" สถานะปกติใช้งานได้' },
    { name: 'DISABLED', kind: 'Constant', doc: 'ค่าคงที่ "disabled" สถานะปิดการใช้งาน' },
    { name: 'ACTIVE', kind: 'Constant', doc: 'ค่าคงที่ "active" สถานะกำลังถูกเลือก' },
    { name: 'WORD', kind: 'Constant', doc: 'ค่าคงที่ "word" ตัดขึ้นบรรทัดใหม่ตามคำ' },
    { name: 'CHAR', kind: 'Constant', doc: 'ค่าคงที่ "char" ตัดขึ้นบรรทัดใหม่ตามตัวอักษร' },
    { name: 'FLAT', kind: 'Constant', doc: 'ขอบเรียบ' },
    { name: 'RAISED', kind: 'Constant', doc: 'ขอบนูนขึ้น' },
    { name: 'SUNKEN', kind: 'Constant', doc: 'ขอบยุบลง' },
    { name: 'GROOVE', kind: 'Constant', doc: 'ขอบเซาะร่อง' },
    { name: 'RIDGE', kind: 'Constant', doc: 'ขอบสันนูน' },
    { name: 'SOLID', kind: 'Constant', doc: 'เส้นขอบทึบ' },
    { name: 'SINGLE', kind: 'Constant', doc: 'โหมดเลือกทีละ 1 รายการ' },
    { name: 'BROWSE', kind: 'Constant', doc: 'โหมดเลือกรายการเดียวและลากเปลี่ยนได้' },
    { name: 'MULTIPLE', kind: 'Constant', doc: 'โหมดเลือกหลายรายการด้วยการคลิก' },
    { name: 'EXTENDED', kind: 'Constant', doc: 'โหมดเลือกหลายรายการด้วย Shift/Ctrl' },
    { name: 'ANCHOR', kind: 'Constant', doc: 'ตำแหน่งรายการที่ปักหมุดไว้' },
    { name: 'TRUE', kind: 'Constant', doc: 'ค่าคงที่ 1 (True)' },
    { name: 'FALSE', kind: 'Constant', doc: 'ค่าคงที่ 0 (False)' },
    { name: 'YES', kind: 'Constant', doc: 'ค่าคงที่ 1 (Yes)' },
    { name: 'NO', kind: 'Constant', doc: 'ค่าคงที่ 0 (No)' },
    { name: 'TkVersion', kind: 'Constant', doc: 'หมายเลขเวอร์ชันของ Tk ที่ใช้งานอยู่' },
    { name: 'TclVersion', kind: 'Constant', doc: 'หมายเลขเวอร์ชันของ Tcl ที่ใช้งานอยู่' }
  ];

  const TTK_MEMBERS = [
    { name: 'Button', kind: 'Class', sig: 'ttk.Button(master=None, text="", command=None, **options)', doc: 'ปุ่มกดสไตล์ธีมระบบ (ttk)' },
    { name: 'Checkbutton', kind: 'Class', sig: 'ttk.Checkbutton(master=None, text="", variable=None, **options)', doc: 'ช่องทำเครื่องหมายสไตล์ธีมระบบ (ttk)' },
    { name: 'Combobox', kind: 'Class', sig: 'ttk.Combobox(master=None, values=[], state="readonly", **options)', doc: 'กล่องดรอปดาวน์เลือกค่าจากรายการ' },
    { name: 'Entry', kind: 'Class', sig: 'ttk.Entry(master=None, textvariable=None, **options)', doc: 'ช่องกรอกข้อความสไตล์ธีมระบบ (ttk)' },
    { name: 'Frame', kind: 'Class', sig: 'ttk.Frame(master=None, padding=0, **options)', doc: 'กรอบจัดกลุ่มวิดเจ็ต (ttk)' },
    { name: 'Label', kind: 'Class', sig: 'ttk.Label(master=None, text="", **options)', doc: 'ป้ายข้อความสไตล์ธีมระบบ (ttk)' },
    { name: 'LabelFrame', kind: 'Class', sig: 'ttk.LabelFrame(master=None, text="", **options)', doc: 'กรอบพร้อมหัวข้อ (ttk)' },
    { name: 'Notebook', kind: 'Class', sig: 'ttk.Notebook(master=None, **options)', doc: 'กล่องสลับหน้าแบบหลายแท็บ (Tabs)' },
    { name: 'PanedWindow', kind: 'Class', sig: 'ttk.PanedWindow(master=None, orient="horizontal", **options)', doc: 'หน้าต่างแบ่งโซนปรับขนาดได้ (ttk)' },
    { name: 'Progressbar', kind: 'Class', sig: 'ttk.Progressbar(master=None, orient="horizontal", length=200, mode="determinate")', doc: 'แถบแสดงความคืบหน้าการทำงาน' },
    { name: 'Radiobutton', kind: 'Class', sig: 'ttk.Radiobutton(master=None, text="", variable=None, value=0)', doc: 'ปุ่มตัวเลือกวงกลม (ttk)' },
    { name: 'Scale', kind: 'Class', sig: 'ttk.Scale(master=None, from_=0, to=100, orient="horizontal")', doc: 'แถบเลื่อนตัวเลข (ttk)' },
    { name: 'Scrollbar', kind: 'Class', sig: 'ttk.Scrollbar(master=None, orient="vertical", command=None)', doc: 'แถบเลื่อน (ttk)' },
    { name: 'Separator', kind: 'Class', sig: 'ttk.Separator(master=None, orient="horizontal")', doc: 'เส้นคั่นแบ่งส่วนหน้าจอ' },
    { name: 'Sizegrip', kind: 'Class', sig: 'ttk.Sizegrip(master=None)', doc: 'มุมจับย่อ-ขยายหน้าต่าง' },
    { name: 'Spinbox', kind: 'Class', sig: 'ttk.Spinbox(master=None, from_=0, to=10)', doc: 'ช่องปรับค่าตัวเลขพร้อมลูกศร (ttk)' },
    { name: 'Style', kind: 'Class', sig: 'ttk.Style(master=None)', doc: 'จัดการธีมและตกแต่งสไตล์ของวิดเจ็ต ttk' },
    { name: 'Treeview', kind: 'Class', sig: 'ttk.Treeview(master=None, columns=(), show="headings")', doc: 'ตารางแสดงข้อมูลแบบหลายคอลัมน์หรือโครงสร้างต้นไม้' },
    { name: 'Menubutton', kind: 'Class', sig: 'ttk.Menubutton(master=None, text="")', doc: 'ปุ่มเมนูย่อย (ttk)' },
    { name: 'OptionMenu', kind: 'Class', sig: 'ttk.OptionMenu(master, variable, default, *values)', doc: 'เมนูดรอปดาวน์ (ttk)' },
    { name: 'LabeledScale', kind: 'Class', sig: 'ttk.LabeledScale(master=None, variable=None, from_=0, to=10)', doc: 'แถบเลื่อนที่มีป้ายตัวเลขกำกับอัตโนมัติ' }
  ];

  const MESSAGEBOX_MEMBERS = [
    { name: 'showinfo', kind: 'Function', sig: 'showinfo(title=None, message=None, **options)', doc: 'แสดงกล่องข้อความแจ้งข้อมูลทั่วไป (ปุ่ม OK)' },
    { name: 'showwarning', kind: 'Function', sig: 'showwarning(title=None, message=None, **options)', doc: 'แสดงกล่องข้อความแจ้งเตือน (ไอคอนคำเตือน)' },
    { name: 'showerror', kind: 'Function', sig: 'showerror(title=None, message=None, **options)', doc: 'แสดงกล่องข้อความแจ้งข้อผิดพลาด (ไอคอน Error)' },
    { name: 'askquestion', kind: 'Function', sig: 'askquestion(title=None, message=None, **options)', doc: 'กล่องถามคำถาม คืนค่า "yes" หรือ "no"' },
    { name: 'askokcancel', kind: 'Function', sig: 'askokcancel(title=None, message=None, **options)', doc: 'กล่องยืนยัน OK / Cancel คืนค่า True หรือ False' },
    { name: 'askyesno', kind: 'Function', sig: 'askyesno(title=None, message=None, **options)', doc: 'กล่องยืนยัน Yes / No คืนค่า True หรือ False' },
    { name: 'askyesnocancel', kind: 'Function', sig: 'askyesnocancel(title=None, message=None, **options)', doc: 'กล่องยืนยัน Yes / No / Cancel คืนค่า True, False หรือ None' },
    { name: 'askretrycancel', kind: 'Function', sig: 'askretrycancel(title=None, message=None, **options)', doc: 'กล่องถามลองใหม่ Retry / Cancel คืนค่า True หรือ False' }
  ];

  const FILEDIALOG_MEMBERS = [
    { name: 'askopenfilename', kind: 'Function', sig: 'askopenfilename(title="เปิดไฟล์", filetypes=[("All Files", "*.*")])', doc: 'เปิดหน้าต่างเลือกไฟล์ 1 ไฟล์ แล้วคืนค่าเป็นพาธไฟล์ (str)' },
    { name: 'askopenfilenames', kind: 'Function', sig: 'askopenfilenames(title="เปิดไฟล์", filetypes=[("All Files", "*.*")])', doc: 'เปิดหน้าต่างเลือกหลายไฟล์ คืนค่าเป็น tuple ของพาธไฟล์' },
    { name: 'asksaveasfilename', kind: 'Function', sig: 'asksaveasfilename(title="บันทึกไฟล์", defaultextension=".txt")', doc: 'เปิดหน้าต่างบันทึกไฟล์ แล้วคืนค่าเป็นพาธไฟล์ที่จะบันทึก (str)' },
    { name: 'askdirectory', kind: 'Function', sig: 'askdirectory(title="เลือกโฟลเดอร์")', doc: 'เปิดหน้าต่างเลือกโฟลเดอร์ แล้วคืนค่าเป็นพาธโฟลเดอร์ (str)' },
    { name: 'askopenfile', kind: 'Function', sig: 'askopenfile(mode="r", **options)', doc: 'เลือกไฟล์และเปิดไฟล์พร้อมอ่านทันที' },
    { name: 'asksaveasfile', kind: 'Function', sig: 'asksaveasfile(mode="w", **options)', doc: 'เลือกตำแหน่งบันทึกและเปิดไฟล์พร้อมเขียนทันที' }
  ];

  const SIMPLEDIALOG_MEMBERS = [
    { name: 'askstring', kind: 'Function', sig: 'askstring(title, prompt, initialvalue=None, show=None)', doc: 'เปิดกล่องป๊อปอัปรับข้อความจากผู้ใช้ คืนค่า str หรือ None' },
    { name: 'askinteger', kind: 'Function', sig: 'askinteger(title, prompt, initialvalue=None, minvalue=None, maxvalue=None)', doc: 'เปิดกล่องป๊อปอัปรับจำนวนเต็ม (int) จากผู้ใช้' },
    { name: 'askfloat', kind: 'Function', sig: 'askfloat(title, prompt, initialvalue=None, minvalue=None, maxvalue=None)', doc: 'เปิดกล่องป๊อปอัปรับเลขทศนิยม (float) จากผู้ใช้' },
    { name: 'Dialog', kind: 'Class', sig: 'Dialog(parent, title=None)', doc: 'คลาสพื้นฐานสำหรับสร้างกล่องโต้ตอบ (Dialog) แบบกำหนดเอง' }
  ];

  const COLORCHOOSER_MEMBERS = [
    { name: 'askcolor', kind: 'Function', sig: 'askcolor(color=None, title="เลือกสี")', doc: 'เปิดหน้าต่างเลือกสี คืนค่า ((r, g, b), "#rrggbb")' }
  ];

  const FONT_MEMBERS = [
    { name: 'Font', kind: 'Class', sig: 'Font(family="Segoe UI", size=12, weight="normal", slant="roman")', doc: 'สร้างอ็อบเจกต์ฟอนต์เพื่อปรับแต่งและใช้ซ้ำในหลายวิดเจ็ต' },
    { name: 'families', kind: 'Function', sig: 'families(root=None)', doc: 'คืนค่ารายชื่อฟอนต์ทั้งหมดที่ติดตั้งอยู่ในเครื่อง' },
    { name: 'names', kind: 'Function', sig: 'names(root=None)', doc: 'คืนค่ารายชื่อฟอนต์ที่ตั้งชื่อไว้ในระบบ Tk' },
    { name: 'nametofont', kind: 'Function', sig: 'nametofont(name)', doc: 'ดึงอ็อบเจกต์ฟอนต์มาตรฐานจากชื่อ เช่น "TkDefaultFont"' },
    { name: 'NORMAL', kind: 'Constant', doc: 'น้ำหนักตัวอักษรปกติ' },
    { name: 'BOLD', kind: 'Constant', doc: 'ตัวอักษรหนา' },
    { name: 'ITALIC', kind: 'Constant', doc: 'ตัวอักษรเอียง' },
    { name: 'ROMAN', kind: 'Constant', doc: 'ตัวอักษรตั้งตรงปกติ' }
  ];

  const SCROLLEDTEXT_MEMBERS = [
    { name: 'ScrolledText', kind: 'Class', sig: 'ScrolledText(master=None, width=40, height=10, wrap="word")', doc: 'กล่องข้อความหลายบรรทัดพร้อมแถบเลื่อนแนวตั้งในตัว' }
  ];

  const MODULE_MEMBERS = {
    tkinter: TKINTER_MEMBERS,
    'tkinter.ttk': TTK_MEMBERS,
    'tkinter.messagebox': MESSAGEBOX_MEMBERS,
    'tkinter.filedialog': FILEDIALOG_MEMBERS,
    'tkinter.simpledialog': SIMPLEDIALOG_MEMBERS,
    'tkinter.colorchooser': COLORCHOOSER_MEMBERS,
    'tkinter.font': FONT_MEMBERS,
    'tkinter.scrolledtext': SCROLLEDTEXT_MEMBERS
  };

  // ==========================================
  // 3. Instance Methods by Widget / Object Type
  // ==========================================
  const COMMON_WIDGET_METHODS = [
    { name: 'pack', kind: 'Method', sig: 'pack(side="top", fill="none", expand=False, padx=0, pady=0)', doc: 'จัดวางวิดเจ็ตแบบเรียงต่อกัน (Pack Geometry Manager)' },
    { name: 'grid', kind: 'Method', sig: 'grid(row=0, column=0, rowspan=1, columnspan=1, sticky="", padx=0, pady=0)', doc: 'จัดวางวิดเจ็ตแบบตารางแถวและคอลัมน์ (Grid Geometry Manager)' },
    { name: 'place', kind: 'Method', sig: 'place(x=0, y=0, relx=None, rely=None, width=None, height=None)', doc: 'จัดวางวิดเจ็ตแบบระบุพิกัดตำแหน่งเจาะจง (Place Geometry Manager)' },
    { name: 'configure', kind: 'Method', sig: 'configure(**options)', doc: 'แก้ไขคุณสมบัติของวิดเจ็ตหลังสร้างแล้ว เช่น text, bg, fg, state' },
    { name: 'config', kind: 'Method', sig: 'config(**options)', doc: 'แก้ไขคุณสมบัติของวิดเจ็ต (ชื่อย่อของ configure)' },
    { name: 'cget', kind: 'Method', sig: 'cget(key)', doc: 'อ่านค่าคุณสมบัติปัจจุบันของวิดเจ็ต เช่น widget.cget("text")' },
    { name: 'destroy', kind: 'Method', sig: 'destroy()', doc: 'ลบและทำลายวิดเจ็ตนี้ (รวมถึงวิดเจ็ตลูกทั้งหมด)' },
    { name: 'bind', kind: 'Method', sig: 'bind(sequence, func, add=None)', doc: 'ผูกเหตุการณ์ (Event) เช่น "<Button-1>", "<Return>", "<Key>" เข้ากับฟังก์ชัน' },
    { name: 'unbind', kind: 'Method', sig: 'unbind(sequence, funcid=None)', doc: 'ยกเลิกการผูกเหตุการณ์ที่ระบุ' },
    { name: 'after', kind: 'Method', sig: 'after(ms, func, *args)', doc: 'ตั้งเวลาให้เรียกฟังก์ชันหลังผ่านไป ms มิลลิวินาที (1000 ms = 1 วินาที)' },
    { name: 'after_cancel', kind: 'Method', sig: 'after_cancel(id)', doc: 'ยกเลิกคำสั่งตั้งเวลาที่สร้างจาก after()' },
    { name: 'pack_forget', kind: 'Method', sig: 'pack_forget()', doc: 'ซ่อนวิดเจ็ตที่วางด้วย pack() ชั่วคราวโดยไม่ลบออก' },
    { name: 'grid_forget', kind: 'Method', sig: 'grid_forget()', doc: 'ซ่อนวิดเจ็ตที่วางด้วย grid() ชั่วคราว' },
    { name: 'grid_remove', kind: 'Method', sig: 'grid_remove()', doc: 'ซ่อนวิดเจ็ตที่วางด้วย grid() โดยจำตำแหน่งเดิมไว้' },
    { name: 'place_forget', kind: 'Method', sig: 'place_forget()', doc: 'ซ่อนวิดเจ็ตที่วางด้วย place() ชั่วคราว' },
    { name: 'focus_set', kind: 'Method', sig: 'focus_set()', doc: 'ย้ายโฟกัสแป้นพิมพ์มายังวิดเจ็ตนี้' },
    { name: 'update', kind: 'Method', sig: 'update()', doc: 'บังคับอัปเดตหน้าจอและเหตุการณ์ทั้งหมดทันที' },
    { name: 'update_idletasks', kind: 'Method', sig: 'update_idletasks()', doc: 'อัปเดตการวาดหน้าจอที่ค้างอยู่โดยไม่รอเหตุการณ์ผู้ใช้' },
    { name: 'columnconfigure', kind: 'Method', sig: 'columnconfigure(index, weight=0, minsize=0)', doc: 'ตั้งค่าน้ำหนักการยืดขยายของคอลัมน์ใน Grid' },
    { name: 'rowconfigure', kind: 'Method', sig: 'rowconfigure(index, weight=0, minsize=0)', doc: 'ตั้งค่าน้ำหนักการยืดขยายของแถวใน Grid' },
    { name: 'winfo_width', kind: 'Method', sig: 'winfo_width()', doc: 'คืนค่าความกว้างปัจจุบันของวิดเจ็ต (พิกเซล)' },
    { name: 'winfo_height', kind: 'Method', sig: 'winfo_height()', doc: 'คืนค่าความสูงปัจจุบันของวิดเจ็ต (พิกเซล)' },
    { name: 'winfo_children', kind: 'Method', sig: 'winfo_children()', doc: 'คืนค่ารายการวิดเจ็ตลูกทั้งหมดที่อยู่ภายใน' },
    { name: 'winfo_exists', kind: 'Method', sig: 'winfo_exists()', doc: 'ตรวจสอบว่าวิดเจ็ตนี้ยังมีอยู่หรือไม่ (1 หรือ 0)' },
    { name: 'lift', kind: 'Method', sig: 'lift(aboveThis=None)', doc: 'เลื่อนวิดเจ็ตขึ้นมาอยู่ด้านบนสุด' },
    { name: 'lower', kind: 'Method', sig: 'lower(belowThis=None)', doc: 'เลื่อนวิดเจ็ตลงไปอยู่ด้านล่างสุด' },
    { name: 'keys', kind: 'Method', sig: 'keys()', doc: 'คืนค่ารายชื่อ option ทั้งหมดที่วิดเจ็ตนี้รองรับ' }
  ];

  const WINDOW_METHODS = [
    { name: 'title', kind: 'Method', sig: 'title(string)', doc: 'ตั้งชื่อหัวข้อบนแถบ Title Bar ของหน้าต่าง' },
    { name: 'geometry', kind: 'Method', sig: 'geometry("กว้างxสูง" หรือ "กว้างxสูง+x+y")', doc: 'กำหนดขนาดและตำแหน่งหน้าต่าง เช่น "400x300" หรือ "400x300+100+100"' },
    { name: 'mainloop', kind: 'Method', sig: 'mainloop()', doc: 'เริ่มวงจรการทำงานหลักของหน้าต่าง GUI (รอรับคลิกและเหตุการณ์ต่างๆ)' },
    { name: 'resizable', kind: 'Method', sig: 'resizable(width=True, height=True)', doc: 'อนุญาตหรือล็อกการย่อขยายหน้าต่างในแนวนอนและแนวตั้ง' },
    { name: 'minsize', kind: 'Method', sig: 'minsize(width, height)', doc: 'กำหนดขนาดต่ำสุดที่ย่อหน้าต่างได้' },
    { name: 'maxsize', kind: 'Method', sig: 'maxsize(width, height)', doc: 'กำหนดขนาดสูงสุดที่ขยายหน้าต่างได้' },
    { name: 'configure', kind: 'Method', sig: 'configure(bg=None, menu=None, **options)', doc: 'ปรับแต่งคุณสมบัติของหน้าต่าง เช่น สีพื้นหลัง bg หรือแถบเมนู menu' },
    { name: 'config', kind: 'Method', sig: 'config(bg=None, menu=None, **options)', doc: 'ปรับแต่งคุณสมบัติของหน้าต่าง (ชื่อย่อของ configure)' },
    { name: 'protocol', kind: 'Method', sig: 'protocol("WM_DELETE_WINDOW", func)', doc: 'ดักจับเหตุการณ์จากระบบหน้าต่าง เช่น ตอนผู้ใช้กดปุ่ม X ปิดหน้าต่าง' },
    { name: 'iconbitmap', kind: 'Method', sig: 'iconbitmap(bitmap)', doc: 'กำหนดไอคอนไฟล์ .ico บนแถบหัวข้อหน้าต่าง' },
    { name: 'iconphoto', kind: 'Method', sig: 'iconphoto(default, *images)', doc: 'กำหนดไอคอนหน้าต่างด้วย PhotoImage (.png)' },
    { name: 'attributes', kind: 'Method', sig: 'attributes("-topmost", True)', doc: 'ตั้งค่าคุณสมบัติพิเศษ เช่น "-topmost", "-alpha", "-fullscreen"' },
    { name: 'state', kind: 'Method', sig: 'state(newstate)', doc: 'เปลี่ยนสถานะหน้าต่าง: "normal", "zoomed" (เต็มจอ), "iconic" (ย่อเก็บ), "withdrawn"' },
    { name: 'overrideredirect', kind: 'Method', sig: 'overrideredirect(boolean)', doc: 'ซ่อนหรือแสดงกรอบ Title Bar ของระบบปฏิบัติการ' },
    { name: 'withdraw', kind: 'Method', sig: 'withdraw()', doc: 'ซ่อนหน้าต่างออกจากหน้าจอชั่วคราว' },
    { name: 'deiconify', kind: 'Method', sig: 'deiconify()', doc: 'แสดงหน้าต่างที่ถูกซ่อนหรือย่อเก็บกลับมา' },
    { name: 'iconify', kind: 'Method', sig: 'iconify()', doc: 'ย่อหน้าต่างลงไปที่ Taskbar' },
    { name: 'destroy', kind: 'Method', sig: 'destroy()', doc: 'ปิดและทำลายหน้าต่าง' },
    { name: 'quit', kind: 'Method', sig: 'quit()', doc: 'ออกจาก mainloop()' },
    { name: 'after', kind: 'Method', sig: 'after(ms, func, *args)', doc: 'ตั้งเวลาให้เรียกฟังก์ชันหลังผ่านไป ms มิลลิวินาที' },
    { name: 'after_cancel', kind: 'Method', sig: 'after_cancel(id)', doc: 'ยกเลิกคำสั่งตั้งเวลา after()' },
    { name: 'bind', kind: 'Method', sig: 'bind(sequence, func)', doc: 'ผูกเหตุการณ์คีย์บอร์ดหรือเมาส์กับหน้าต่าง' },
    { name: 'bind_all', kind: 'Method', sig: 'bind_all(sequence, func)', doc: 'ผูกเหตุการณ์ให้ทำงานกับทุกวิดเจ็ตในโปรแกรม' },
    { name: 'unbind', kind: 'Method', sig: 'unbind(sequence)', doc: 'ยกเลิกการผูกเหตุการณ์' },
    { name: 'update', kind: 'Method', sig: 'update()', doc: 'บังคับอัปเดตหน้าต่างและเหตุการณ์ทั้งหมด' },
    { name: 'update_idletasks', kind: 'Method', sig: 'update_idletasks()', doc: 'อัปเดตขนาดและหน้าจอที่รอวาด' },
    { name: 'columnconfigure', kind: 'Method', sig: 'columnconfigure(index, weight=1)', doc: 'ตั้งค่าน้ำหนักการยืดขยายคอลัมน์ใน Grid' },
    { name: 'rowconfigure', kind: 'Method', sig: 'rowconfigure(index, weight=1)', doc: 'ตั้งค่าน้ำหนักการยืดขยายแถวใน Grid' },
    { name: 'winfo_screenwidth', kind: 'Method', sig: 'winfo_screenwidth()', doc: 'คืนค่าความกว้างของหน้าจอคอมพิวเตอร์ (พิกเซล)' },
    { name: 'winfo_screenheight', kind: 'Method', sig: 'winfo_screenheight()', doc: 'คืนค่าความสูงของหน้าจอคอมพิวเตอร์ (พิกเซล)' },
    { name: 'winfo_width', kind: 'Method', sig: 'winfo_width()', doc: 'คืนค่าความกว้างปัจจุบันของหน้าต่าง' },
    { name: 'winfo_height', kind: 'Method', sig: 'winfo_height()', doc: 'คืนค่าความสูงปัจจุบันของหน้าต่าง' },
    { name: 'winfo_children', kind: 'Method', sig: 'winfo_children()', doc: 'คืนค่ารายการวิดเจ็ตลูกทั้งหมดในหน้าต่าง' },
    { name: 'focus_force', kind: 'Method', sig: 'focus_force()', doc: 'บังคับดึงโฟกัสมายังหน้าต่างนี้' },
    { name: 'lift', kind: 'Method', sig: 'lift()', doc: 'ยกหน้าต่างขึ้นมาอยู่ด้านหน้าสุด' },
    { name: 'option_add', kind: 'Method', sig: 'option_add(pattern, value)', doc: 'กำหนดค่าเริ่มต้น เช่น ฟอนต์หลักให้ทุกวิดเจ็ตในโปรแกรม' },
    { name: 'clipboard_clear', kind: 'Method', sig: 'clipboard_clear()', doc: 'ล้างข้อมูลใน Clipboard' },
    { name: 'clipboard_append', kind: 'Method', sig: 'clipboard_append(string)', doc: 'คัดลอกข้อความลง Clipboard' },
    { name: 'clipboard_get', kind: 'Method', sig: 'clipboard_get()', doc: 'อ่านข้อความจาก Clipboard' },
    { name: 'bell', kind: 'Method', sig: 'bell()', doc: 'ส่งเสียงแจ้งเตือนของระบบ' }
  ];

  const TYPE_METHODS = {
    Tk: WINDOW_METHODS,
    Toplevel: [
      ...WINDOW_METHODS,
      { name: 'transient', kind: 'Method', sig: 'transient(master)', doc: 'ตั้งให้หน้าต่างย่อยอยู่เหนือหน้าต่างแม่เสมอ' },
      { name: 'grab_set', kind: 'Method', sig: 'grab_set()', doc: 'ล็อกโฟกัสให้อยู่ในหน้าต่างย่อยนี้เท่านั้น (Modal Dialog)' },
      { name: 'grab_release', kind: 'Method', sig: 'grab_release()', doc: 'ปลดล็อกโฟกัสจาก grab_set()' },
      { name: 'wait_window', kind: 'Method', sig: 'wait_window(window=None)', doc: 'รอจนกว่าหน้าต่างย่อยจะถูกปิด' }
    ],
    Widget: COMMON_WIDGET_METHODS,
    Label: COMMON_WIDGET_METHODS,
    Frame: COMMON_WIDGET_METHODS,
    LabelFrame: COMMON_WIDGET_METHODS,
    Message: COMMON_WIDGET_METHODS,
    Button: [
      { name: 'invoke', kind: 'Method', sig: 'invoke()', doc: 'สั่งทำงานคำสั่งของปุ่มเสมือนผู้ใช้คลิก' },
      { name: 'flash', kind: 'Method', sig: 'flash()', doc: 'ทำให้ปุ่มกระพริบสีสั้นๆ' },
      ...COMMON_WIDGET_METHODS
    ],
    Entry: [
      { name: 'get', kind: 'Method', sig: 'get()', doc: 'อ่านข้อความทั้งหมดในช่องกรอกคืนค่าเป็น str' },
      { name: 'insert', kind: 'Method', sig: 'insert(index, string)', doc: 'แทรกข้อความที่ตำแหน่งระบุ เช่น entry.insert(0, "ข้อความ")' },
      { name: 'delete', kind: 'Method', sig: 'delete(first, last=None)', doc: 'ลบข้อความ เช่น entry.delete(0, tk.END) เพื่อล้างทั้งหมด' },
      { name: 'icursor', kind: 'Method', sig: 'icursor(index)', doc: 'ย้ายตำแหน่งเคอร์เซอร์ไปยังตำแหน่งที่ระบุ' },
      { name: 'select_range', kind: 'Method', sig: 'select_range(start, end)', doc: 'คลุมดำเลือกข้อความตั้งแต่ start ถึง end' },
      { name: 'select_clear', kind: 'Method', sig: 'select_clear()', doc: 'ยกเลิกการคลุมดำเลือกข้อความ' },
      { name: 'xview', kind: 'Method', sig: 'xview(*args)', doc: 'ควบคุมการเลื่อนมุมมองแนวนอน' },
      ...COMMON_WIDGET_METHODS
    ],
    Text: [
      { name: 'get', kind: 'Method', sig: 'get("1.0", tk.END)', doc: 'อ่านข้อความตั้งแต่ตำแหน่ง index1 ถึง index2 (เช่น "1.0" ถึง tk.END)' },
      { name: 'insert', kind: 'Method', sig: 'insert(tk.END, chars, *tags)', doc: 'แทรกข้อความลงในกล่อง Text เช่น text.insert(tk.END, "สวัสดี\\n")' },
      { name: 'delete', kind: 'Method', sig: 'delete("1.0", tk.END)', doc: 'ลบข้อความในช่วงที่ระบุ เช่น text.delete("1.0", tk.END)' },
      { name: 'see', kind: 'Method', sig: 'see(index)', doc: 'เลื่อนหน้าจอให้มองเห็นตำแหน่งที่ระบุ เช่น text.see(tk.END)' },
      { name: 'index', kind: 'Method', sig: 'index(index)', doc: 'แปลงตำแหน่งเป็นรูปแบบ "บรรทัด.คอลัมน์"' },
      { name: 'tag_add', kind: 'Method', sig: 'tag_add(tagName, index1, index2)', doc: 'ติดแท็กให้ช่วงข้อความเพื่อจัดรูปแบบ' },
      { name: 'tag_config', kind: 'Method', sig: 'tag_config(tagName, foreground=None, font=None)', doc: 'กำหนดสีหรือฟอนต์ของแท็กข้อความ' },
      { name: 'tag_remove', kind: 'Method', sig: 'tag_remove(tagName, index1, index2)', doc: 'ลบแท็กออกจากช่วงข้อความ' },
      { name: 'search', kind: 'Method', sig: 'search(pattern, index, stopindex=None)', doc: 'ค้นหาข้อความภายในกล่อง Text' },
      { name: 'edit_undo', kind: 'Method', sig: 'edit_undo()', doc: 'ย้อนกลับการแก้ไข (ต้องเปิด undo=True)' },
      { name: 'edit_redo', kind: 'Method', sig: 'edit_redo()', doc: 'ทำซ้ำการแก้ไข (ต้องเปิด undo=True)' },
      { name: 'yview', kind: 'Method', sig: 'yview(*args)', doc: 'เชื่อมต่อกับ Scrollbar แนวตั้ง' },
      { name: 'xview', kind: 'Method', sig: 'xview(*args)', doc: 'เชื่อมต่อกับ Scrollbar แนวนอน' },
      ...COMMON_WIDGET_METHODS
    ],
    ScrolledText: [
      { name: 'get', kind: 'Method', sig: 'get("1.0", tk.END)', doc: 'อ่านข้อความใน ScrolledText' },
      { name: 'insert', kind: 'Method', sig: 'insert(tk.END, chars)', doc: 'แทรกข้อความลงใน ScrolledText' },
      { name: 'delete', kind: 'Method', sig: 'delete("1.0", tk.END)', doc: 'ลบข้อความใน ScrolledText' },
      { name: 'see', kind: 'Method', sig: 'see(index)', doc: 'เลื่อนให้เห็นตำแหน่งที่ระบุ' },
      { name: 'tag_add', kind: 'Method', sig: 'tag_add(tagName, index1, index2)', doc: 'ติดแท็กให้ช่วงข้อความ' },
      { name: 'tag_config', kind: 'Method', sig: 'tag_config(tagName, **options)', doc: 'ตั้งค่ารูปแบบของแท็กข้อความ' },
      ...COMMON_WIDGET_METHODS
    ],
    Canvas: [
      { name: 'create_line', kind: 'Method', sig: 'create_line(x1, y1, x2, y2, fill="black", width=1)', doc: 'วาดเส้นตรงหรือเส้นต่อเนื่องบน Canvas' },
      { name: 'create_rectangle', kind: 'Method', sig: 'create_rectangle(x1, y1, x2, y2, fill="", outline="black")', doc: 'วาดรูปสี่เหลี่ยมบน Canvas' },
      { name: 'create_oval', kind: 'Method', sig: 'create_oval(x1, y1, x2, y2, fill="", outline="black")', doc: 'วาดวงกลมหรือวงรีในกรอบ (x1, y1) ถึง (x2, y2)' },
      { name: 'create_polygon', kind: 'Method', sig: 'create_polygon(x1, y1, x2, y2, x3, y3, fill="")', doc: 'วาดรูปหลายเหลี่ยมบน Canvas' },
      { name: 'create_arc', kind: 'Method', sig: 'create_arc(x1, y1, x2, y2, start=0, extent=90)', doc: 'วาดส่วนโค้งหรือรูปพายบน Canvas' },
      { name: 'create_text', kind: 'Method', sig: 'create_text(x, y, text="", fill="black", font=None)', doc: 'วาดข้อความลงบนพิกัด (x, y) ของ Canvas' },
      { name: 'create_image', kind: 'Method', sig: 'create_image(x, y, image=None, anchor="center")', doc: 'วางรูปภาพ PhotoImage บน Canvas' },
      { name: 'create_window', kind: 'Method', sig: 'create_window(x, y, window=None, anchor="center")', doc: 'ฝังวิดเจ็ตอื่นลงบนพื้นที่ Canvas' },
      { name: 'move', kind: 'Method', sig: 'move(tagOrId, xAmount, yAmount)', doc: 'เลื่อนตำแหน่งวัตถุบน Canvas ตามระยะ (dx, dy)' },
      { name: 'coords', kind: 'Method', sig: 'coords(tagOrId, *args)', doc: 'อ่านหรือกำหนดพิกัดใหม่ให้วัตถุบน Canvas' },
      { name: 'itemconfig', kind: 'Method', sig: 'itemconfig(tagOrId, **options)', doc: 'แก้ไขคุณสมบัติของวัตถุบน Canvas เช่น สี fill หรือข้อความ text' },
      { name: 'itemcget', kind: 'Method', sig: 'itemcget(tagOrId, option)', doc: 'อ่านค่าคุณสมบัติของวัตถุบน Canvas' },
      { name: 'delete', kind: 'Method', sig: 'delete(*args)', doc: 'ลบวัตถุตาม ID/แท็ก หรือใช้ canvas.delete("all") เพื่อลบทั้งหมด' },
      { name: 'bbox', kind: 'Method', sig: 'bbox(*args)', doc: 'คืนค่ากรอบสี่เหลี่ยมล้อมรอบวัตถุ (x1, y1, x2, y2)' },
      { name: 'find_withtag', kind: 'Method', sig: 'find_withtag(tagOrId)', doc: 'ค้นหารหัสวัตถุทั้งหมดที่มีแท็กตรงกัน' },
      { name: 'find_overlapping', kind: 'Method', sig: 'find_overlapping(x1, y1, x2, y2)', doc: 'ค้นหาวัตถุที่ซ้อนทับในกรอบพื้นที่ (ใช้ตรวจการชนได้)' },
      { name: 'tag_bind', kind: 'Method', sig: 'tag_bind(tagOrId, sequence, func)', doc: 'ผูกเหตุการณ์คลิกหรือเมาส์กับวัตถุเฉพาะชิ้นบน Canvas' },
      { name: 'scale', kind: 'Method', sig: 'scale(tagOrId, xOrigin, yOrigin, xScale, yScale)', doc: 'ย่อหรือขยายขนาดวัตถุบน Canvas' },
      { name: 'yview', kind: 'Method', sig: 'yview(*args)', doc: 'เชื่อมกับ Scrollbar แนวตั้ง' },
      { name: 'xview', kind: 'Method', sig: 'xview(*args)', doc: 'เชื่อมกับ Scrollbar แนวนอน' },
      ...COMMON_WIDGET_METHODS
    ],
    Listbox: [
      { name: 'insert', kind: 'Method', sig: 'insert(index, *elements)', doc: 'เพิ่มรายการใหม่ เช่น listbox.insert(tk.END, "รายการที่ 1")' },
      { name: 'delete', kind: 'Method', sig: 'delete(first, last=None)', doc: 'ลบรายการ เช่น listbox.delete(0, tk.END)' },
      { name: 'get', kind: 'Method', sig: 'get(first, last=None)', doc: 'อ่านข้อความของรายการตามลำดับ index' },
      { name: 'curselection', kind: 'Method', sig: 'curselection()', doc: 'คืนค่า tuple ของ index รายการที่กำลังถูกเลือกอยู่' },
      { name: 'size', kind: 'Method', sig: 'size()', doc: 'คืนค่าจำนวนรายการทั้งหมดใน Listbox' },
      { name: 'selection_set', kind: 'Method', sig: 'selection_set(first, last=None)', doc: 'สั่งเลือกรายการตามตำแหน่ง index' },
      { name: 'selection_clear', kind: 'Method', sig: 'selection_clear(first, last=None)', doc: 'ยกเลิกการเลือกรายการ' },
      { name: 'activate', kind: 'Method', sig: 'activate(index)', doc: 'ตั้งค่ารายการที่ active' },
      { name: 'see', kind: 'Method', sig: 'see(index)', doc: 'เลื่อนให้เห็นรายการที่ระบุ' },
      { name: 'yview', kind: 'Method', sig: 'yview(*args)', doc: 'เชื่อมกับ Scrollbar แนวตั้ง' },
      ...COMMON_WIDGET_METHODS
    ],
    Checkbutton: [
      { name: 'select', kind: 'Method', sig: 'select()', doc: 'ติ๊กเลือกช่องทำเครื่องหมาย' },
      { name: 'deselect', kind: 'Method', sig: 'deselect()', doc: 'เอาเครื่องหมายติ๊กถูกออก' },
      { name: 'toggle', kind: 'Method', sig: 'toggle()', doc: 'สลับสถานะติ๊กถูก / ไม่ติ๊กถูก' },
      { name: 'invoke', kind: 'Method', sig: 'invoke()', doc: 'สลับสถานะและเรียกฟังก์ชัน command' },
      ...COMMON_WIDGET_METHODS
    ],
    Radiobutton: [
      { name: 'select', kind: 'Method', sig: 'select()', doc: 'เลือกตัวเลือกนี้' },
      { name: 'deselect', kind: 'Method', sig: 'deselect()', doc: 'ยกเลิกการเลือกตัวเลือกนี้' },
      { name: 'invoke', kind: 'Method', sig: 'invoke()', doc: 'เลือกตัวเลือกนี้และเรียก command' },
      ...COMMON_WIDGET_METHODS
    ],
    Scale: [
      { name: 'get', kind: 'Method', sig: 'get()', doc: 'อ่านค่าตัวเลขปัจจุบันจากแถบเลื่อน' },
      { name: 'set', kind: 'Method', sig: 'set(value)', doc: 'กำหนดค่าให้แถบเลื่อน' },
      ...COMMON_WIDGET_METHODS
    ],
    Spinbox: [
      { name: 'get', kind: 'Method', sig: 'get()', doc: 'อ่านค่าปัจจุบันใน Spinbox' },
      { name: 'set', kind: 'Method', sig: 'set(value)', doc: 'ตั้งค่าใหม่ให้ Spinbox' },
      { name: 'insert', kind: 'Method', sig: 'insert(index, s)', doc: 'แทรกข้อความ' },
      { name: 'delete', kind: 'Method', sig: 'delete(first, last=None)', doc: 'ลบข้อความ' },
      ...COMMON_WIDGET_METHODS
    ],
    Scrollbar: [
      { name: 'set', kind: 'Method', sig: 'set(first, last)', doc: 'อัปเดตตำแหน่งแถบเลื่อน (ใช้คู่กับ yscrollcommand / xscrollcommand)' },
      { name: 'get', kind: 'Method', sig: 'get()', doc: 'อ่านตำแหน่งแถบเลื่อนปัจจุบัน' },
      ...COMMON_WIDGET_METHODS
    ],
    Menu: [
      { name: 'add_command', kind: 'Method', sig: 'add_command(label="", command=None, accelerator="")', doc: 'เพิ่มรายการคำสั่งในเมนู' },
      { name: 'add_cascade', kind: 'Method', sig: 'add_cascade(label="", menu=None)', doc: 'เพิ่มเมนูย่อยแบบกางลง (Submenu)' },
      { name: 'add_separator', kind: 'Method', sig: 'add_separator()', doc: 'เพิ่มเส้นคั่นแบ่งหมวดหมู่ในเมนู' },
      { name: 'add_checkbutton', kind: 'Method', sig: 'add_checkbutton(label="", variable=None, command=None)', doc: 'เพิ่มรายการแบบติ๊กถูกในเมนู' },
      { name: 'add_radiobutton', kind: 'Method', sig: 'add_radiobutton(label="", variable=None, value=None)', doc: 'เพิ่มรายการแบบตัวเลือกเดี่ยวในเมนู' },
      { name: 'entryconfig', kind: 'Method', sig: 'entryconfig(index, **options)', doc: 'แก้ไขคุณสมบัติของรายการเมนูตามตำแหน่ง' },
      { name: 'delete', kind: 'Method', sig: 'delete(index1, index2=None)', doc: 'ลบรายการออกจากเมนู' },
      { name: 'tk_popup', kind: 'Method', sig: 'tk_popup(x, y)', doc: 'แสดงเมนูแบบคลิกขวา (Context Menu) ที่พิกัด (x, y)' },
      ...COMMON_WIDGET_METHODS
    ],
    Variable: [
      { name: 'get', kind: 'Method', sig: 'get()', doc: 'อ่านค่าปัจจุบันที่เก็บอยู่ในตัวแปร Tkinter' },
      { name: 'set', kind: 'Method', sig: 'set(value)', doc: 'กำหนดค่าใหม่และอัปเดตทุกวิดเจ็ตที่ผูกไว้ทันที' },
      { name: 'trace_add', kind: 'Method', sig: 'trace_add("write", callback)', doc: 'ดักฟังเมื่อค่าตัวแปรเปลี่ยน ("write", "read", "unset")' },
      { name: 'trace_remove', kind: 'Method', sig: 'trace_remove(mode, cbname)', doc: 'ยกเลิกการดักฟังตัวแปร' }
    ],
    PhotoImage: [
      { name: 'width', kind: 'Method', sig: 'width()', doc: 'คืนค่าความกว้างของรูปภาพ (พิกเซล)' },
      { name: 'height', kind: 'Method', sig: 'height()', doc: 'คืนค่าความสูงของรูปภาพ (พิกเซล)' },
      { name: 'subsample', kind: 'Method', sig: 'subsample(x, y="")', doc: 'ย่อขนาดรูปภาพลงตามสัดส่วนจำนวนเต็ม เช่น subsample(2, 2)' },
      { name: 'zoom', kind: 'Method', sig: 'zoom(x, y="")', doc: 'ขยายขนาดรูปภาพตามสัดส่วนจำนวนเต็ม' },
      { name: 'copy', kind: 'Method', sig: 'copy()', doc: 'คัดลอกรูปภาพเป็น PhotoImage ใหม่' }
    ],
    Combobox: [
      { name: 'get', kind: 'Method', sig: 'get()', doc: 'อ่านค่าข้อความที่เลือกอยู่ใน Combobox' },
      { name: 'set', kind: 'Method', sig: 'set(value)', doc: 'กำหนดค่าข้อความที่แสดงใน Combobox' },
      { name: 'current', kind: 'Method', sig: 'current(newindex=None)', doc: 'อ่านหรือตั้งลำดับ index ของรายการที่เลือก' },
      ...COMMON_WIDGET_METHODS
    ],
    Treeview: [
      { name: 'heading', kind: 'Method', sig: 'heading(column, text="", anchor="center", command=None)', doc: 'ตั้งชื่อหัวตารางของคอลัมน์' },
      { name: 'column', kind: 'Method', sig: 'column(column, width=100, anchor="w", stretch=True)', doc: 'กำหนดความกว้างและการจัดวางของคอลัมน์' },
      { name: 'insert', kind: 'Method', sig: 'insert(parent, index, iid=None, text="", values=())', doc: 'เพิ่มแถวข้อมูลใหม่ลงในตาราง เช่น tree.insert("", tk.END, values=(...))' },
      { name: 'delete', kind: 'Method', sig: 'delete(*items)', doc: 'ลบแถวข้อมูลที่ระบุออกจากตาราง' },
      { name: 'get_children', kind: 'Method', sig: 'get_children(item=None)', doc: 'คืนค่ารหัสแถวทั้งหมดในตาราง' },
      { name: 'selection', kind: 'Method', sig: 'selection()', doc: 'คืนค่า tuple ของรหัสแถวที่ผู้ใช้กำลังเลือก' },
      { name: 'item', kind: 'Method', sig: 'item(item, option=None, **kw)', doc: 'อ่านหรือแก้ไขข้อมูลในแถว เช่น tree.item(row_id, "values")' },
      { name: 'set', kind: 'Method', sig: 'set(item, column=None, value=None)', doc: 'อ่านหรือแก้ไขค่าในเซลล์เฉพาะคอลัมน์' },
      { name: 'focus', kind: 'Method', sig: 'focus(item=None)', doc: 'อ่านหรือกำหนดแถวที่กำลังโฟกัส' },
      { name: 'see', kind: 'Method', sig: 'see(item)', doc: 'เลื่อนตารางให้เห็นแถวที่ระบุ' },
      { name: 'tag_configure', kind: 'Method', sig: 'tag_configure(tagname, background=None, foreground=None)', doc: 'กำหนดสีพื้นหลังหรือฟอนต์ให้แถวที่มีแท็ก' },
      { name: 'yview', kind: 'Method', sig: 'yview(*args)', doc: 'เชื่อมกับ Scrollbar แนวตั้ง' },
      ...COMMON_WIDGET_METHODS
    ],
    Notebook: [
      { name: 'add', kind: 'Method', sig: 'add(child, text="", sticky="nsew")', doc: 'เพิ่มแท็บใหม่เข้าไปใน Notebook' },
      { name: 'insert', kind: 'Method', sig: 'insert(where, child, **kw)', doc: 'แทรกแท็บใหม่ที่ตำแหน่งระบุ' },
      { name: 'forget', kind: 'Method', sig: 'forget(tab_id)', doc: 'ลบแท็บออกจาก Notebook' },
      { name: 'select', kind: 'Method', sig: 'select(tab_id=None)', doc: 'อ่านหรือสลับไปยังแท็บที่ระบุ' },
      { name: 'tab', kind: 'Method', sig: 'tab(tab_id, option=None, **kw)', doc: 'อ่านหรือแก้ไขคุณสมบัติของแท็บ เช่น text' },
      { name: 'tabs', kind: 'Method', sig: 'tabs()', doc: 'คืนค่ารายการแท็บทั้งหมด' },
      { name: 'index', kind: 'Method', sig: 'index(tab_id)', doc: 'คืนค่าลำดับตัวเลขของแท็บ' },
      ...COMMON_WIDGET_METHODS
    ],
    Progressbar: [
      { name: 'start', kind: 'Method', sig: 'start(interval=50)', doc: 'เริ่มวิ่งแถบความคืบหน้าอัตโนมัติ' },
      { name: 'stop', kind: 'Method', sig: 'stop()', doc: 'หยุดการวิ่งแถบความคืบหน้า' },
      { name: 'step', kind: 'Method', sig: 'step(amount=1.0)', doc: 'เพิ่มค่าความคืบหน้าทีละ amount' },
      ...COMMON_WIDGET_METHODS
    ],
    Style: [
      { name: 'theme_use', kind: 'Method', sig: 'theme_use(themename=None)', doc: 'อ่านหรือเปลี่ยนธีม ttk เช่น "clam", "vista", "xpnative", "default"' },
      { name: 'theme_names', kind: 'Method', sig: 'theme_names()', doc: 'คืนค่ารายชื่อธีม ttk ทั้งหมดที่ใช้งานได้' },
      { name: 'configure', kind: 'Method', sig: 'configure(style, **kw)', doc: 'กำหนดสไตล์ให้วิดเจ็ต ttk เช่น style.configure("TButton", font=...)' },
      { name: 'map', kind: 'Method', sig: 'map(style, **kw)', doc: 'กำหนดสไตล์ตามสถานะ เช่น hover / pressed / disabled' }
    ],
    Font: [
      { name: 'configure', kind: 'Method', sig: 'configure(family=None, size=None, weight=None)', doc: 'แก้ไขขนาดหรือรูปแบบฟอนต์' },
      { name: 'cget', kind: 'Method', sig: 'cget(option)', doc: 'อ่านค่าคุณสมบัติฟอนต์' },
      { name: 'actual', kind: 'Method', sig: 'actual(option=None)', doc: 'คืนค่าฟอนต์จริงที่ระบบเลือกใช้' },
      { name: 'measure', kind: 'Method', sig: 'measure(text)', doc: 'วัดความกว้างข้อความเป็นพิกเซลเมื่อแสดงด้วยฟอนต์นี้' },
      { name: 'metrics', kind: 'Method', sig: 'metrics()', doc: 'คืนค่าระยะความสูงบรรทัดของฟอนต์' },
      { name: 'copy', kind: 'Method', sig: 'copy()', doc: 'คัดลอกอ็อบเจกต์ฟอนต์' }
    ]
  };

  // Map class constructors to instance type names
  const CONSTRUCTOR_TO_TYPE = {
    Tk: 'Tk',
    Toplevel: 'Toplevel',
    Frame: 'Frame',
    LabelFrame: 'LabelFrame',
    PanedWindow: 'Widget',
    Label: 'Label',
    Message: 'Message',
    Button: 'Button',
    Entry: 'Entry',
    Text: 'Text',
    ScrolledText: 'ScrolledText',
    Canvas: 'Canvas',
    Checkbutton: 'Checkbutton',
    Radiobutton: 'Radiobutton',
    Listbox: 'Listbox',
    Scrollbar: 'Scrollbar',
    Scale: 'Scale',
    Spinbox: 'Spinbox',
    Menu: 'Menu',
    Menubutton: 'Widget',
    OptionMenu: 'Widget',
    PhotoImage: 'PhotoImage',
    BitmapImage: 'PhotoImage',
    StringVar: 'Variable',
    IntVar: 'Variable',
    DoubleVar: 'Variable',
    BooleanVar: 'Variable',
    Variable: 'Variable',
    Combobox: 'Combobox',
    Treeview: 'Treeview',
    Notebook: 'Notebook',
    Progressbar: 'Progressbar',
    Separator: 'Widget',
    Sizegrip: 'Widget',
    Style: 'Style',
    Font: 'Font'
  };

  // Standard importable modules for `import ...` / `from ...`
  const IMPORTABLE_MODULES = [
    { name: 'tkinter', detail: 'GUI Library (Built-in)', doc: 'ไลบรารีสร้างหน้าต่างกราฟิก GUI มาตรฐานของ Python (ฝังมาในโปรแกรมแล้ว)' },
    { name: 'tkinter as tk', isSnippet: true, insertText: 'tkinter as tk', detail: 'แนะนำ (Standard alias)', doc: 'นำเข้า tkinter โดยตั้งชื่อย่อว่า tk (นิยมใช้มากที่สุด)' },
    { name: 'tkinter.ttk', detail: 'GUI Modern Widgets', doc: 'วิดเจ็ตธีมสมัยใหม่ของ Tkinter (Combobox, Treeview, Notebook, Progressbar)' },
    { name: 'tkinter.messagebox', detail: 'GUI Message Dialogs', doc: 'กล่องข้อความแจ้งเตือนและยืนยันของ Tkinter' },
    { name: 'tkinter.filedialog', detail: 'GUI File Dialogs', doc: 'หน้าต่างเลือกเปิด/บันทึกไฟล์และเลือกโฟลเดอร์' },
    { name: 'tkinter.simpledialog', detail: 'GUI Input Dialogs', doc: 'กล่องป๊อปอัปรับค่าข้อความหรือตัวเลข' },
    { name: 'tkinter.colorchooser', detail: 'GUI Color Picker', doc: 'หน้าต่างเลือกสีของ Tkinter' },
    { name: 'tkinter.font', detail: 'GUI Font Manager', doc: 'จัดการฟอนต์ของ Tkinter' },
    { name: 'tkinter.scrolledtext', detail: 'GUI ScrolledText', doc: 'กล่องข้อความหลายบรรทัดพร้อม Scrollbar ในตัว' },
    { name: 'math', detail: 'Standard Library', doc: 'ฟังก์ชันคณิตศาสตร์ (sqrt, sin, cos, pi ฯลฯ)' },
    { name: 'random', detail: 'Standard Library', doc: 'สุ่มตัวเลขและสุ่มเลือกข้อมูล' },
    { name: 'datetime', detail: 'Standard Library', doc: 'จัดการวันที่และเวลา' },
    { name: 'time', detail: 'Standard Library', doc: 'จัดการเวลาและหน่วงเวลา (sleep)' },
    { name: 'os', detail: 'Standard Library', doc: 'จัดการไฟล์ โฟลเดอร์ และระบบปฏิบัติการ' },
    { name: 'sys', detail: 'Standard Library', doc: 'ข้อมูลและพารามิเตอร์ของระบบ Python' },
    { name: 'json', detail: 'Standard Library', doc: 'อ่านและเขียนข้อมูลรูปแบบ JSON' },
    { name: 'csv', detail: 'Standard Library', doc: 'อ่านและเขียนไฟล์ CSV' },
    { name: 're', detail: 'Standard Library', doc: 'Regular Expressions สำหรับค้นหาและจัดการข้อความ' },
    { name: 'pathlib', detail: 'Standard Library', doc: 'จัดการพาธไฟล์แบบเชิงวัตถุ' },
    { name: 'collections', detail: 'Standard Library', doc: 'โครงสร้างข้อมูลเพิ่มเติม (Counter, deque, defaultdict)' },
    { name: 'sqlite3', detail: 'Standard Library', doc: 'ฐานข้อมูล SQLite ในตัว Python' },
    { name: 'turtle', detail: 'Standard Library', doc: 'วาดกราฟิกด้วยเต่า (Turtle Graphics)' }
  ];

  // Basic Python Builtins & Snippets for general typing
  const PYTHON_BUILTINS = [
    { name: 'print', kind: 'Function', sig: 'print(*values, sep=" ", end="\\n")', doc: 'แสดงผลข้อความหรือค่าตัวแปรออกทาง Console' },
    { name: 'input', kind: 'Function', sig: 'input(prompt="")', doc: 'รับข้อมูลข้อความจากผู้ใช้ทางแป้นพิมพ์' },
    { name: 'len', kind: 'Function', sig: 'len(obj)', doc: 'คืนค่าความยาวหรือจำนวนสมาชิก' },
    { name: 'range', kind: 'Function', sig: 'range(start, stop, step=1)', doc: 'สร้างลำดับตัวเลขสำหรับใช้กับลูป for' },
    { name: 'int', kind: 'Class', sig: 'int(x=0)', doc: 'แปลงค่าเป็นจำนวนเต็ม (Integer)' },
    { name: 'float', kind: 'Class', sig: 'float(x=0.0)', doc: 'แปลงค่าเป็นเลขทศนิยม (Float)' },
    { name: 'str', kind: 'Class', sig: 'str(object="")', doc: 'แปลงค่าเป็นข้อความ (String)' },
    { name: 'bool', kind: 'Class', sig: 'bool(x=False)', doc: 'แปลงค่าเป็นตรรกะ True / False' },
    { name: 'list', kind: 'Class', sig: 'list(iterable=())', doc: 'สร้างหรือแปลงเป็นลิสต์ (List)' },
    { name: 'dict', kind: 'Class', sig: 'dict(**kwargs)', doc: 'สร้างพจนานุกรม (Dictionary)' },
    { name: 'tuple', kind: 'Class', sig: 'tuple(iterable=())', doc: 'สร้างหรือแปลงเป็นทูเพิล (Tuple)' },
    { name: 'set', kind: 'Class', sig: 'set(iterable=())', doc: 'สร้างเซต (Set)' },
    { name: 'type', kind: 'Function', sig: 'type(object)', doc: 'ตรวจสอบชนิดข้อมูลของตัวแปร' },
    { name: 'isinstance', kind: 'Function', sig: 'isinstance(obj, classinfo)', doc: 'ตรวจสอบว่าอ็อบเจกต์เป็นชนิดที่ระบุหรือไม่' },
    { name: 'sum', kind: 'Function', sig: 'sum(iterable, start=0)', doc: 'หาผลรวมของตัวเลขในลิสต์หรือทูเพิล' },
    { name: 'min', kind: 'Function', sig: 'min(*args)', doc: 'หาค่าน้อยที่สุด' },
    { name: 'max', kind: 'Function', sig: 'max(*args)', doc: 'หาค่ามากที่สุด' },
    { name: 'abs', kind: 'Function', sig: 'abs(x)', doc: 'หาค่าสัมบูรณ์' },
    { name: 'round', kind: 'Function', sig: 'round(number, ndigits=None)', doc: 'ปัดเศษทศนิยม' },
    { name: 'sorted', kind: 'Function', sig: 'sorted(iterable, key=None, reverse=False)', doc: 'คืนค่าลิสต์ใหม่ที่เรียงลำดับแล้ว' },
    { name: 'enumerate', kind: 'Function', sig: 'enumerate(iterable, start=0)', doc: 'วนลูปพร้อมได้ทั้งลำดับ index และค่าสมาชิก' },
    { name: 'zip', kind: 'Function', sig: 'zip(*iterables)', doc: 'จับคู่สมาชิกจากหลายลิสต์พร้อมกัน' },
    { name: 'open', kind: 'Function', sig: 'open(file, mode="r", encoding="utf-8")', doc: 'เปิดไฟล์เพื่ออ่านหรือเขียนข้อมูล' }
  ];

  const TKINTER_SNIPPETS = [
    {
      label: 'tkapp',
      detail: 'Snippet: โครงสร้างโปรแกรม GUI Tkinter พื้นฐาน',
      doc: 'สร้างโค้ดเริ่มต้นหน้าต่าง Tkinter พร้อม Label, Button และ mainloop()',
      insertText: [
        'import tkinter as tk',
        'from tkinter import messagebox',
        '',
        'root = tk.Tk()',
        'root.title("${1:โปรแกรมของฉัน}")',
        'root.geometry("${2:400x300}")',
        '',
        'label = tk.Label(root, text="${3:สวัสดี Tkinter}", font=("Segoe UI", 14))',
        'label.pack(pady=20)',
        '',
        'def on_click():',
        '    messagebox.showinfo("แจ้งเตือน", "${4:คุณกดปุ่มแล้ว!}")',
        '',
        'btn = tk.Button(root, text="${5:คลิกที่นี่}", command=on_click)',
        'btn.pack(pady=10)',
        '',
        'root.mainloop()',
        '$0'
      ].join('\n')
    },
    {
      label: 'tkclass',
      detail: 'Snippet: โครงสร้าง Tkinter แบบคลาส (OOP)',
      doc: 'สร้างโครงสร้างหน้าต่าง Tkinter แบบสืบทอดจาก tk.Tk',
      insertText: [
        'import tkinter as tk',
        '',
        'class ${1:App}(tk.Tk):',
        '    def __init__(self):',
        '        super().__init__()',
        '        self.title("${2:โปรแกรมของฉัน}")',
        '        self.geometry("${3:400x300}")',
        '        self.create_widgets()',
        '',
        '    def create_widgets(self):',
        '        self.label = tk.Label(self, text="${4:สวัสดี Tkinter}", font=("Segoe UI", 14))',
        '        self.label.pack(pady=20)',
        '        $0',
        '',
        'if __name__ == "__main__":',
        '    app = ${1:App}()',
        '    app.mainloop()'
      ].join('\n')
    }
  ];

  // ==========================================
  // 4. Lightweight Python Context Analyzer
  // ==========================================
  function analyzeDocument(code) {
    const moduleAliases = Object.create(null); // alias -> canonical module name (e.g. 'tk' -> 'tkinter')
    const directSymbols = Object.create(null); // symbol -> { module, originalName }
    const varTypes = Object.create(null);      // varName (or 'self.varName') -> typeName (e.g. 'Tk', 'Entry')
    let hasTkinterStarImport = false;
    let hasTtkStarImport = false;
    let usesTkinter = false;

    if (!code) {
      return { moduleAliases, directSymbols, varTypes, hasTkinterStarImport, hasTtkStarImport, usesTkinter };
    }

    const lines = code.split(/\r?\n/);

    // Pass 1: Imports
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].replace(/#.*$/, '').trim();
      if (!line) continue;

      // import tkinter as tk / import tkinter.ttk as ttk / import tkinter
      const impMatch = line.match(/^import\s+(.+)$/);
      if (impMatch) {
        const parts = impMatch[1].split(',');
        for (const rawPart of parts) {
          const m = rawPart.trim().match(/^([a-zA-Z_][\w.]*)(?:\s+as\s+([a-zA-Z_]\w*))?$/);
          if (!m) continue;
          const modName = m[1];
          const alias = m[2];
          if (modName === 'tkinter' || modName.startsWith('tkinter.')) {
            usesTkinter = true;
            if (alias) {
              moduleAliases[alias] = modName;
            } else if (modName === 'tkinter') {
              moduleAliases['tkinter'] = 'tkinter';
            } else {
              // e.g. import tkinter.messagebox -> registers tkinter and tkinter.messagebox
              moduleAliases['tkinter'] = 'tkinter';
              moduleAliases[modName] = modName;
            }
          }
        }
        continue;
      }

      // from tkinter import ... / from tkinter.ttk import ...
      const fromMatch = line.match(/^from\s+(tkinter(?:\.[a-zA-Z_]\w*)?)\s+import\s+(.+)$/);
      if (fromMatch) {
        usesTkinter = true;
        const baseMod = fromMatch[1];
        const importedPart = fromMatch[2].replace(/[()]/g, '').trim();

        if (importedPart === '*') {
          if (baseMod === 'tkinter') hasTkinterStarImport = true;
          if (baseMod === 'tkinter.ttk') hasTtkStarImport = true;
          continue;
        }

        const items = importedPart.split(',');
        for (const rawItem of items) {
          const m = rawItem.trim().match(/^([a-zA-Z_]\w*)(?:\s+as\s+([a-zA-Z_]\w*))?$/);
          if (!m) continue;
          const origName = m[1];
          const localName = m[2] || origName;

          // Check if importing a submodule from tkinter (e.g. from tkinter import ttk, messagebox as mb)
          const subModKey = `${baseMod}.${origName}`;
          if (MODULE_MEMBERS[subModKey]) {
            moduleAliases[localName] = subModKey;
          } else {
            directSymbols[localName] = { module: baseMod, originalName: origName };
          }
        }
      }
    }

    // Pass 2: Variable & Class inheritance type inference
    const tkSubclasses = Object.create(null);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].replace(/#.*$/, '');

      // class App(tk.Tk): or class MyFrame(tk.Frame):
      const classMatch = line.match(/^\s*class\s+([a-zA-Z_]\w*)\s*\(\s*(?:[a-zA-Z_]\w*\.)?([a-zA-Z_]\w*)\s*\)/);
      if (classMatch) {
        const clsName = classMatch[1];
        const baseCls = classMatch[2];
        if (CONSTRUCTOR_TO_TYPE[baseCls]) {
          tkSubclasses[clsName] = CONSTRUCTOR_TO_TYPE[baseCls];
          varTypes['self'] = CONSTRUCTOR_TO_TYPE[baseCls];
        }
      }

      // Match assignments: var = tk.Label(...) or self.btn = ttk.Button(...) or root = Tk()
      const assignMatch = line.match(/^\s*((?:self\.)?[a-zA-Z_]\w*)\s*(?::[^=]+)?=\s*(?:([a-zA-Z_][\w.]*)\.)?([a-zA-Z_]\w*)\s*\(/);
      if (assignMatch) {
        const varName = assignMatch[1];
        const qualifier = assignMatch[2] || '';
        const ctorName = assignMatch[3];

        // Resolve canonical constructor name if aliased via directSymbols
        let resolvedCtor = ctorName;
        if (!qualifier && directSymbols[ctorName]) {
          resolvedCtor = directSymbols[ctorName].originalName;
        }

        const inferredType = CONSTRUCTOR_TO_TYPE[resolvedCtor] || tkSubclasses[resolvedCtor];
        if (!inferredType) continue;

        // Only infer if qualifier is a known tkinter module/alias, or ctorName is directly imported/known
        const isQualifiedTk = qualifier && (
          moduleAliases[qualifier] ||
          qualifier === 'tkinter' ||
          qualifier.startsWith('tkinter.') ||
          qualifier === 'tk' ||
          qualifier === 'ttk'
        );
        const isDirectTk = !qualifier && (
          directSymbols[ctorName] ||
          hasTkinterStarImport ||
          hasTtkStarImport ||
          tkSubclasses[ctorName] ||
          usesTkinter
        );

        if (isQualifiedTk || isDirectTk) {
          varTypes[varName] = inferredType;
        }
      }
    }

    return { moduleAliases, directSymbols, varTypes, hasTkinterStarImport, hasTtkStarImport, usesTkinter };
  }

  function isInsideStringOrComment(textBeforeCursor) {
    let inSingle = false;
    let inDouble = false;
    for (let i = 0; i < textBeforeCursor.length; i++) {
      const ch = textBeforeCursor[i];
      const prev = i > 0 ? textBeforeCursor[i - 1] : '';
      if (!inSingle && !inDouble) {
        if (ch === '#') return true;
        if (ch === "'") inSingle = true;
        else if (ch === '"') inDouble = true;
      } else if (inSingle && ch === "'" && prev !== '\\') {
        inSingle = false;
      } else if (inDouble && ch === '"' && prev !== '\\') {
        inDouble = false;
      }
    }
    return inSingle || inDouble;
  }

  // Find enclosing function call name & current active parameter index (supports multi-line calls!)
  function findEnclosingCall(model, position) {
    const startLine = Math.max(1, position.lineNumber - 25);
    const textBefore = model.getValueInRange({
      startLineNumber: startLine,
      startColumn: 1,
      endLineNumber: position.lineNumber,
      endColumn: position.column
    });

    let parenDepth = 0;
    let bracketDepth = 0;
    let braceDepth = 0;
    let inSingle = false;
    let inDouble = false;
    let commaCount = 0;

    // Scan backwards from cursor to find the nearest unmatched '('
    for (let i = textBefore.length - 1; i >= 0; i--) {
      const ch = textBefore[i];
      const prev = i > 0 ? textBefore[i - 1] : '';

      if (inSingle) {
        if (ch === "'" && prev !== '\\') inSingle = false;
        continue;
      }
      if (inDouble) {
        if (ch === '"' && prev !== '\\') inDouble = false;
        continue;
      }

      if (ch === "'") { inSingle = true; continue; }
      if (ch === '"') { inDouble = true; continue; }

      if (ch === ')') { parenDepth++; continue; }
      if (ch === ']') { bracketDepth++; continue; }
      if (ch === '}') { braceDepth++; continue; }
      if (ch === '[') { if (bracketDepth > 0) bracketDepth--; continue; }
      if (ch === '{') { if (braceDepth > 0) braceDepth--; continue; }

      if (ch === ',' && parenDepth === 0 && bracketDepth === 0 && braceDepth === 0) {
        commaCount++;
        continue;
      }

      if (ch === '(') {
        if (parenDepth === 0) {
          // Found the opening paren of the current call!
          const beforeParen = textBefore.slice(0, i).trimEnd();
          const callMatch = beforeParen.match(/((?:[a-zA-Z_]\w*\.)*[a-zA-Z_]\w*)$/);
          if (!callMatch) return null;

          const fullCall = callMatch[1];
          const dotIdx = fullCall.lastIndexOf('.');
          const qualifier = dotIdx !== -1 ? fullCall.slice(0, dotIdx) : '';
          const funcName = dotIdx !== -1 ? fullCall.slice(dotIdx + 1) : fullCall;

          // Check if cursor is right after '=' (value side of kwarg, not kwarg name)
          const insideSinceLastComma = textBefore.slice(i + 1).split(',').pop() || '';
          const isTypingValue = /=/.test(insideSinceLastComma);

          return {
            fullCall,
            qualifier,
            funcName,
            activeParameter: commaCount,
            isTypingValue
          };
        } else {
          parenDepth--;
        }
      }
    }

    return null;
  }

  // Helper to resolve a dotted expression like "tk", "tkinter.ttk", "root", "self.entry"
  function resolveMembersForExpression(expr, docInfo) {
    // 1. Direct module alias (e.g. tk, ttk, messagebox, tkinter)
    if (docInfo.moduleAliases[expr]) {
      const modName = docInfo.moduleAliases[expr];
      return { source: modName, members: MODULE_MEMBERS[modName] || [] };
    }

    // 2. Dotted submodule via alias (e.g. tk.ttk, tk.messagebox, tkinter.filedialog)
    const parts = expr.split('.');
    if (parts.length === 2) {
      const baseMod = docInfo.moduleAliases[parts[0]] || (parts[0] === 'tkinter' ? 'tkinter' : null);
      if (baseMod) {
        const subMod = `${baseMod}.${parts[1]}`;
        if (MODULE_MEMBERS[subMod]) {
          return { source: subMod, members: MODULE_MEMBERS[subMod] };
        }
      }
    }

    // 3. Variable instance type (e.g. root, self.btn, entry, canvas)
    if (docInfo.varTypes[expr]) {
      const typeName = docInfo.varTypes[expr];
      return { source: typeName, members: TYPE_METHODS[typeName] || COMMON_WIDGET_METHODS };
    }

    // 4. Fallback for common conventional names when tkinter is imported in the file
    if (docInfo.usesTkinter) {
      const lower = expr.replace(/^self\./, '').toLowerCase();
      if (lower === 'tk') return { source: 'tkinter', members: TKINTER_MEMBERS };
      if (lower === 'ttk') return { source: 'tkinter.ttk', members: TTK_MEMBERS };
      if (lower === 'messagebox' || lower === 'mb') return { source: 'tkinter.messagebox', members: MESSAGEBOX_MEMBERS };
      if (lower === 'filedialog' || lower === 'fd') return { source: 'tkinter.filedialog', members: FILEDIALOG_MEMBERS };
      if (lower === 'simpledialog' || lower === 'sd') return { source: 'tkinter.simpledialog', members: SIMPLEDIALOG_MEMBERS };
      if (lower === 'colorchooser') return { source: 'tkinter.colorchooser', members: COLORCHOOSER_MEMBERS };
      if (lower === 'root' || lower === 'window' || lower === 'win' || lower === 'app') {
        return { source: 'Tk', members: TYPE_METHODS.Tk };
      }
      if (lower === 'canvas' || lower === 'cv') return { source: 'Canvas', members: TYPE_METHODS.Canvas };
      if (lower === 'entry' || lower === 'ent') return { source: 'Entry', members: TYPE_METHODS.Entry };
      if (lower === 'text' || lower === 'txt') return { source: 'Text', members: TYPE_METHODS.Text };
      if (lower === 'tree' || lower === 'treeview') return { source: 'Treeview', members: TYPE_METHODS.Treeview };
      if (lower === 'listbox' || lower === 'lb') return { source: 'Listbox', members: TYPE_METHODS.Listbox };
      if (lower === 'menu' || lower === 'menubar') return { source: 'Menu', members: TYPE_METHODS.Menu };
      if (lower === 'btn' || lower === 'button') return { source: 'Button', members: TYPE_METHODS.Button };
      if (lower === 'lbl' || lower === 'label') return { source: 'Label', members: TYPE_METHODS.Label };
      if (lower === 'frame' || lower === 'frm') return { source: 'Frame', members: TYPE_METHODS.Frame };
    }

    return null;
  }

  // Lookup signature & documentation for a function/method/class call
  function lookupCallableInfo(qualifier, funcName, docInfo) {
    if (qualifier) {
      const resolved = resolveMembersForExpression(qualifier, docInfo);
      if (resolved) {
        const hit = resolved.members.find(m => m.name === funcName);
        if (hit) return { ...hit, owner: resolved.source };
      }
    }

    // Direct imported symbol or bare builtin
    if (docInfo.directSymbols[funcName]) {
      const sym = docInfo.directSymbols[funcName];
      const modList = MODULE_MEMBERS[sym.module] || [];
      const hit = modList.find(m => m.name === sym.originalName);
      if (hit) return { ...hit, owner: sym.module };
    }

    if (docInfo.usesTkinter) {
      for (const modName of Object.keys(MODULE_MEMBERS)) {
        const hit = MODULE_MEMBERS[modName].find(m => m.name === funcName);
        if (hit) return { ...hit, owner: modName };
      }
    }

    const builtin = PYTHON_BUILTINS.find(b => b.name === funcName);
    if (builtin) return { ...builtin, owner: 'builtins' };

    return null;
  }

  function mapKind(monaco, kindStr) {
    const K = monaco.languages.CompletionItemKind;
    switch (kindStr) {
      case 'Class': return K.Class;
      case 'Method': return K.Method;
      case 'Function': return K.Function;
      case 'Module': return K.Module;
      case 'Constant': return K.Constant;
      case 'Property': return K.Property;
      case 'Snippet': return K.Snippet;
      case 'Keyword': return K.Keyword;
      default: return K.Variable;
    }
  }

  // ==========================================
  // 5. Register Monaco Providers
  // ==========================================
  function registerPythonIntelliSense(monaco) {
    if (!monaco || !monaco.languages) return;

    // 5.1 Completion Item Provider
    monaco.languages.registerCompletionItemProvider('python', {
      triggerCharacters: ['.'],
      provideCompletionItems: function (model, position) {
        const lineContent = model.getLineContent(position.lineNumber);
        const textBeforeCursor = lineContent.slice(0, position.column - 1);

        // Skip inside comments or string literals
        if (isInsideStringOrComment(textBeforeCursor)) {
          return { suggestions: [] };
        }

        const wordInfo = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: wordInfo.startColumn,
          endColumn: wordInfo.endColumn
        };

        const code = model.getValue();
        const docInfo = analyzeDocument(code);
        const suggestions = [];

        // --- Case A: `from <module> import <symbol>` ---
        const fromImportMatch = textBeforeCursor.match(/^\s*from\s+(tkinter(?:\.[a-zA-Z_]\w*)?)\s+import\s+(?:.*,\s*)?([a-zA-Z_]\w*)?$/);
        if (fromImportMatch) {
          const modName = fromImportMatch[1];
          const members = MODULE_MEMBERS[modName];
          if (members) {
            members.forEach((m, idx) => {
              suggestions.push({
                label: m.name,
                kind: mapKind(monaco, m.kind),
                detail: m.sig || `${modName}.${m.name}`,
                documentation: m.doc,
                insertText: m.name,
                sortText: `0_${String(idx).padStart(3, '0')}_${m.name}`,
                range
              });
            });
            return { suggestions };
          }
        }

        // --- Case B: `import <module>` or `from <module>` ---
        const importStmtMatch = textBeforeCursor.match(/^\s*(import|from)\s+([a-zA-Z_][\w.]*)?$/);
        if (importStmtMatch) {
          const stmtType = importStmtMatch[1];
          const typedMod = importStmtMatch[2] || '';
          const modRange = {
            startLineNumber: position.lineNumber,
            endLineNumber: position.lineNumber,
            startColumn: position.column - typedMod.length,
            endColumn: position.column
          };

          IMPORTABLE_MODULES.forEach((mod, idx) => {
            if (stmtType === 'from' && mod.isSnippet) return;
            suggestions.push({
              label: mod.name,
              kind: mod.isSnippet ? monaco.languages.CompletionItemKind.Snippet : monaco.languages.CompletionItemKind.Module,
              detail: mod.detail,
              documentation: mod.doc,
              insertText: mod.insertText || mod.name,
              sortText: `0_${String(idx).padStart(3, '0')}_${mod.name}`,
              range: modRange
            });
          });
          return { suggestions };
        }

        // --- Case C: Member Access `<expr>.<member>` ---
        const dotMatch = textBeforeCursor.match(/((?:[a-zA-Z_]\w*\.)*[a-zA-Z_]\w*)\.([a-zA-Z_]\w*)?$/);
        if (dotMatch) {
          const expr = dotMatch[1];
          const resolved = resolveMembersForExpression(expr, docInfo);
          if (resolved && resolved.members.length > 0) {
            resolved.members.forEach((m, idx) => {
              suggestions.push({
                label: m.name,
                kind: mapKind(monaco, m.kind),
                detail: m.sig ? `${m.sig}` : `${resolved.source}.${m.name}`,
                documentation: m.doc,
                insertText: m.name,
                sortText: `0_${String(idx).padStart(3, '0')}_${m.name}`,
                range
              });
            });
            return { suggestions };
          }
          return { suggestions: [] };
        }

        // --- Case D: Keyword arguments inside widget / layout / dialog calls ---
        const enclosingCall = findEnclosingCall(model, position);
        if (enclosingCall && !enclosingCall.isTypingValue) {
          let resolvedFunc = enclosingCall.funcName;
          if (!enclosingCall.qualifier && docInfo.directSymbols[resolvedFunc]) {
            resolvedFunc = docInfo.directSymbols[resolvedFunc].originalName;
          }

          const kwargList = WIDGET_SPECIFIC_KWARGS[resolvedFunc];
          if (kwargList && kwargList.length > 0) {
            kwargList.forEach((kw, idx) => {
              suggestions.push({
                label: `${kw.name}=`,
                kind: monaco.languages.CompletionItemKind.Property,
                detail: `${kw.name}: ${kw.detail}`,
                documentation: kw.doc,
                insertText: `${kw.name}=`,
                sortText: `0_${String(idx).padStart(3, '0')}_${kw.name}`,
                range
              });
            });
          }
        }

        // --- Case E: Direct imported symbols (`from tkinter import ...` or `*`) ---
        const addedNames = new Set();

        Object.keys(docInfo.directSymbols).forEach((localName) => {
          const sym = docInfo.directSymbols[localName];
          const members = MODULE_MEMBERS[sym.module] || [];
          const hit = members.find(m => m.name === sym.originalName);
          if (hit && !addedNames.has(localName)) {
            addedNames.add(localName);
            suggestions.push({
              label: localName,
              kind: mapKind(monaco, hit.kind),
              detail: hit.sig || `${sym.module}.${hit.name}`,
              documentation: hit.doc,
              insertText: localName,
              sortText: `1_${localName}`,
              range
            });
          }
        });

        Object.keys(docInfo.moduleAliases).forEach((alias) => {
          if (alias.includes('.') || addedNames.has(alias)) return;
          addedNames.add(alias);
          suggestions.push({
            label: alias,
            kind: monaco.languages.CompletionItemKind.Module,
            detail: `module ${docInfo.moduleAliases[alias]}`,
            documentation: `โมดูล ${docInfo.moduleAliases[alias]}`,
            insertText: alias,
            sortText: `1_${alias}`,
            range
          });
        });

        if (docInfo.hasTkinterStarImport) {
          TKINTER_MEMBERS.forEach((m) => {
            if (addedNames.has(m.name)) return;
            addedNames.add(m.name);
            suggestions.push({
              label: m.name,
              kind: mapKind(monaco, m.kind),
              detail: m.sig || `tkinter.${m.name}`,
              documentation: m.doc,
              insertText: m.name,
              sortText: `1_${m.name}`,
              range
            });
          });
        }

        if (docInfo.hasTtkStarImport) {
          TTK_MEMBERS.forEach((m) => {
            if (addedNames.has(m.name)) return;
            addedNames.add(m.name);
            suggestions.push({
              label: m.name,
              kind: mapKind(monaco, m.kind),
              detail: m.sig || `tkinter.ttk.${m.name}`,
              documentation: m.doc,
              insertText: m.name,
              sortText: `1_${m.name}`,
              range
            });
          });
        }

        // --- Case F: Tkinter Starter Snippets ---
        if (!enclosingCall) {
          TKINTER_SNIPPETS.forEach((snip) => {
            suggestions.push({
              label: snip.label,
              kind: monaco.languages.CompletionItemKind.Snippet,
              detail: snip.detail,
              documentation: snip.doc,
              insertText: snip.insertText,
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              sortText: `2_${snip.label}`,
              range
            });
          });
        }

        // --- Case G: Python Built-in Functions ---
        PYTHON_BUILTINS.forEach((b) => {
          if (addedNames.has(b.name)) return;
          addedNames.add(b.name);
          suggestions.push({
            label: b.name,
            kind: mapKind(monaco, b.kind),
            detail: b.sig,
            documentation: b.doc,
            insertText: b.name,
            sortText: `3_${b.name}`,
            range
          });
        });

        return { suggestions };
      }
    });

    // 5.2 Signature Help Provider (Parameter Hints when typing `(` or `,`)
    monaco.languages.registerSignatureHelpProvider('python', {
      signatureHelpTriggerCharacters: ['(', ','],
      provideSignatureHelp: function (model, position) {
        const enclosingCall = findEnclosingCall(model, position);
        if (!enclosingCall) return null;

        const docInfo = analyzeDocument(model.getValue());
        const info = lookupCallableInfo(enclosingCall.qualifier, enclosingCall.funcName, docInfo);
        if (!info || !info.sig) return null;

        // Parse parameters inside signature string for highlighting
        const paramMatch = info.sig.match(/\((.*)\)/);
        const paramList = paramMatch && paramMatch[1].trim()
          ? paramMatch[1].split(',').map(p => ({ label: p.trim() }))
          : [];

        return {
          value: {
            signatures: [
              {
                label: info.sig,
                documentation: info.doc || '',
                parameters: paramList
              }
            ],
            activeSignature: 0,
            activeParameter: Math.min(enclosingCall.activeParameter, Math.max(0, paramList.length - 1))
          },
          dispose: function () {}
        };
      }
    });

    // 5.3 Hover Documentation Provider
    monaco.languages.registerHoverProvider('python', {
      provideHover: function (model, position) {
        const word = model.getWordAtPosition(position);
        if (!word) return null;

        const lineContent = model.getLineContent(position.lineNumber);
        const beforeWord = lineContent.slice(0, word.startColumn - 1);
        const qualMatch = beforeWord.match(/((?:[a-zA-Z_]\w*\.)*[a-zA-Z_]\w*)\.$/);
        const qualifier = qualMatch ? qualMatch[1] : '';

        const docInfo = analyzeDocument(model.getValue());
        const info = lookupCallableInfo(qualifier, word.word, docInfo);
        if (!info) return null;

        const header = info.sig ? `\`\`\`python\n${info.sig}\n\`\`\`` : `\`\`\`python\n${info.owner}.${info.name}\n\`\`\``;
        const body = info.doc || '';

        return {
          range: new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn),
          contents: [
            { value: header },
            { value: body }
          ]
        };
      }
    });
  }

  // Export for browser (Electron Renderer) and Node.js testing
  global.registerPythonIntelliSense = registerPythonIntelliSense;
  global._pythonIntelliSenseInternals = {
    analyzeDocument,
    findEnclosingCall,
    resolveMembersForExpression,
    lookupCallableInfo,
    MODULE_MEMBERS,
    TYPE_METHODS,
    WIDGET_SPECIFIC_KWARGS
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      registerPythonIntelliSense,
      analyzeDocument,
      findEnclosingCall,
      resolveMembersForExpression,
      lookupCallableInfo
    };
  }
})(typeof window !== 'undefined' ? window : globalThis);
