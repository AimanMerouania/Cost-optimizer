import sys

try:
    import fitz  # PyMuPDF
    doc = fitz.open(sys.argv[1])
    text = ""
    for page in doc:
        text += page.get_text()
    
    with open("pdf_content.txt", "w", encoding="utf-8") as f:
        f.write(text)
    print("Extracted using PyMuPDF (fitz). Saved to pdf_content.txt")
except ImportError:
    try:
        import PyPDF2
        with open(sys.argv[1], 'rb') as file:
            reader = PyPDF2.PdfReader(file)
            text = ""
            for page in reader.pages:
                text += page.extract_text() + "\n"
        
        with open("pdf_content.txt", "w", encoding="utf-8") as f:
            f.write(text)
        print("Extracted using PyPDF2. Saved to pdf_content.txt")
    except ImportError:
        print("Please install PyMuPDF or PyPDF2: pip install PyMuPDF PyPDF2")
except Exception as e:
    print(f"Error: {e}")
