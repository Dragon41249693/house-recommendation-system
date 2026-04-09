import os
import sys
import json
import numpy as np

# This script is meant to be run with the Dataset\tf_env\Scripts\python.exe
# which has tensorflow installed.

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from app import ai_logic

def main():
    if len(sys.argv) < 3:
        print(json.dumps({"error": "Missing arguments"}))
        return

    task = sys.argv[1]
    image_path = sys.argv[2]
    
    if task == "validate":
        result = ai_logic.validate_image(image_path)
        print(json.dumps(result))
    elif task == "extract":
        vector = ai_logic.extract_resnet_features(image_path)
        print(json.dumps(vector.tolist()))
    elif task == "visualize":
        viz = ai_logic.generate_cnn_visualizations(image_path)
        print(json.dumps(viz))
    elif task == "classify":
        res = ai_logic.classify_room(image_path)
        print(json.dumps(res))
    elif task == "gradcam":
        res = ai_logic.generate_gradcam(image_path)
        print(json.dumps(res))
    else:
        print(json.dumps({"error": f"Unknown task: {task}"}))

if __name__ == "__main__":
    main()
