import pypdf

pdf_path = "/Users/slaygen/.gemini/antigravity-ide/brain/1f3f6ac6-ed52-4d01-b4ef-7c78d18fa3d9/media__1783955618709.pdf"

reader = pypdf.PdfReader(pdf_path)
print("Total Pages:", len(reader.pages))

# Print page 32 text
page_32 = reader.pages[31]
print("--- Page 32 Text ---")
print(page_32.extract_text()[:1500])
