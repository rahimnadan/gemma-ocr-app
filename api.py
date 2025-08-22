from flask import Flask, request, jsonify
from PIL import Image
import ollama
import io
import base64
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

@app.route('/ocr', methods=['POST'])
def ocr():
    if 'image' not in request.files:
        return jsonify({'error': 'No image uploaded'}), 400
    file = request.files['image']
    try:
        image_bytes = file.read()
        # Optionally validate image
        img = Image.open(io.BytesIO(image_bytes))
        # Run OCR with Gemma-3
        response = ollama.chat(
            model='gemma3:12b',
            messages=[{
                'role': 'user',
                'content': """Analyze the text in the provided image. Extract all readable content and present it in a structured Markdown format that is clear, concise, and well-organized. Ensure proper formatting (e.g., headings, lists, or code blocks) as necessary to represent the content effectively.""",
                'images': [image_bytes]
            }]
        )
        return jsonify({'result': response.message.content})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000) 