import os
import sys
import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
import joblib

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "models", "model.pkl")
SCALER_PATH = os.path.join(BASE_DIR, "models", "scaler.pkl")

model = None
scaler = None

def init_model():
    global model, scaler
    # If model doesn't exist, trigger training script dynamically
    if not os.path.exists(MODEL_PATH) or not os.path.exists(SCALER_PATH):
        print("Model or scaler not found. Running training script...")
        import subprocess
        try:
            train_script = os.path.join(BASE_DIR, "train.py")
            subprocess.run([sys.executable, train_script], cwd=BASE_DIR, check=True)
        except Exception as e:
            print(f"Error training model: {e}")
            return False
            
    try:
        model = joblib.load(MODEL_PATH)
        scaler = joblib.load(SCALER_PATH)
        print(f"Model loaded successfully from {MODEL_PATH}")
        print(f"Scaler loaded successfully from {SCALER_PATH}")
        return True
    except Exception as e:
        print(f"Failed to load model: {e}")
        return False

# Mapping rules
proto_map = {'tcp': 0, 'udp': 1, 'icmp': 2}
service_map = {'http': 0, 'dns': 1, 'ftp': 2, 'ssh': 3, 'smtp': 4, 'private': 5}

mitigations = {
    'normal': 'No action required. Traffic is within normal baselines.',
    'dos': 'Mitigation: Trigger SYN-flood rate limits. Restrict high-connection sources via firewall.',
    'ddos': 'Mitigation: Route through scrubbers. Enable IP reputation firewalls and Geo-IP blocking.',
    'bruteforce': 'Mitigation: Lock user account temporary. Enable Multi-Factor Authentication (MFA).',
    'portscan': 'Mitigation: Temporarily ban source IP. Disable unused open ports in security groups.',
    'botnet': 'Mitigation: Isolate infected endpoint. Revoke DNS and block C2 outbound IP addresses.',
    'probe': 'Mitigation: Enable stealth ports mode. Log scans, drop incoming packets from source subnet.'
}

def preprocess_row(row):
    # Safe checks and type conversions
    try:
        duration = float(row.get('duration', 0))
        proto = str(row.get('protocol_type', 'tcp')).lower()
        service = str(row.get('service', 'private')).lower()
        src_bytes = float(row.get('src_bytes', 0))
        dst_bytes = float(row.get('dst_bytes', 0))
        count = float(row.get('count', 1))
        srv_count = float(row.get('srv_count', 1))
        serror_rate = float(row.get('serror_rate', 0.0))
        
        # Map values
        p_val = proto_map.get(proto, 0)
        s_val = service_map.get(service, 5)
        
        features = [duration, p_val, s_val, src_bytes, dst_bytes, count, srv_count, serror_rate]
        return features
    except Exception as e:
        print(f"Error preprocessing row: {e}")
        return None

@app.route('/health', methods=['GET'])
def health():
    if model is not None and scaler is not None:
        return jsonify({"status": "healthy", "model_loaded": True})
    return jsonify({"status": "degraded", "model_loaded": False}), 503

@app.route('/predict', methods=['POST'])
def predict():
    global model, scaler
    if model is None or scaler is None:
        if not init_model():
            return jsonify({"status": "error", "message": "Model not loaded"}), 500
            
    try:
        content = request.json
        if not content:
            return jsonify({"status": "error", "message": "Missing JSON body"}), 400
            
        # Support both single object and list of objects
        is_batch = isinstance(content, list)
        rows = content if is_batch else [content]
        
        preprocessed_data = []
        valid_rows = []
        
        for idx, row in enumerate(rows):
            features = preprocess_row(row)
            if features is not None:
                preprocessed_data.append(features)
                valid_rows.append(row)
                
        if not preprocessed_data:
            return jsonify({"status": "error", "message": "No valid data rows provided"}), 400
            
        # Convert to Pandas DataFrame to maintain correct feature names and avoid scikit-learn warnings
        feature_names = ['duration', 'protocol_type', 'service', 'src_bytes', 'dst_bytes', 'count', 'srv_count', 'serror_rate']
        X_df = pd.DataFrame(preprocessed_data, columns=feature_names)
        X_scaled = scaler.transform(X_df)
        
        # Predict labels and probability distributions
        preds = model.predict(X_scaled)
        probs = model.predict_proba(X_scaled)
        
        # Get feature importances from RF to explain decisions
        importances = model.feature_importances_
        feature_names = ['duration', 'protocol_type', 'service', 'src_bytes', 'dst_bytes', 'count', 'srv_count', 'serror_rate']
        
        results = []
        for i, (pred, prob_dist) in enumerate(zip(preds, probs)):
            label_idx = np.where(model.classes_ == pred)[0][0]
            confidence = float(prob_dist[label_idx]) * 100
            
            # Simple feature explanations based on feature weights * standardized values
            row_scaled = X_scaled[i]
            contributions = np.abs(row_scaled * importances)
            contrib_pct = contributions / np.sum(contributions) if np.sum(contributions) > 0 else importances
            
            explanation = {name: round(float(weight) * 100, 1) for name, weight in zip(feature_names, contrib_pct)}
            
            results.append({
                "label": pred,
                "confidence": round(confidence, 2),
                "mitigation": mitigations.get(pred, 'Review system event logs for anomalies.'),
                "explanations": explanation,
                "timestamp": datetime.datetime.utcnow().isoformat() + 'Z'
            })
            
        return jsonify({
            "status": "success",
            "results": results if is_batch else results[0]
        })
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({"status": "error", "message": str(e)}), 500

if __name__ == '__main__':
    # Initialize the model on startup
    init_model()
    # Run server on port 5001 (keep 5000 free for the Express Node server!)
    app.run(host='0.0.0.0', port=5001, debug=False)
