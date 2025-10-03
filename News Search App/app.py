from flask import Flask, request, jsonify
import io, pdfplumber, base64
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

def extract_text_pages(file_obj):
    pages = []
    with pdfplumber.open(file_obj) as pdf:
        for idx, page in enumerate(pdf.pages, start=1):
            try:
                text = page.extract_text() or ""
            except Exception:
                text = ""

            # Convert page to image
            try:
                pil_img = page.to_image(resolution=120).original
                buffer = io.BytesIO()
                pil_img.save(buffer, format="PNG")
                img_str = base64.b64encode(buffer.getvalue()).decode("utf-8")
            except Exception:
                img_str = None

            pages.append({
                "page": idx,
                "text": text,
                "image": img_str  # base64 image
            })
    return pages

@app.route("/upload-multiple", methods=["POST"])
def upload_multiple():
    uploaded_files = request.files.getlist("files")
    results = []

    for file in uploaded_files:
        pages = extract_text_pages(io.BytesIO(file.read()))
        results.append({
            "file_name": file.filename,
            "pages": pages
        })

    return jsonify(results)

if __name__ == "__main__":
    app.run(debug=True)
