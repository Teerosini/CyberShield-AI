import os
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
import joblib

def generate_synthetic_data(n_samples=5000):
    np.random.seed(42)
    
    # Feature list:
    # duration, protocol_type (tcp=0, udp=1, icmp=2), src_bytes, dst_bytes, count, srv_count, serror_rate, label (0=normal, 1=dos, 2=ddos, 3=bruteforce, 4=portscan, 5=botnet, 6=probe)
    
    data = []
    
    protocols = ['tcp', 'udp', 'icmp']
    services = ['http', 'dns', 'ftp', 'ssh', 'smtp', 'private']
    
    for _ in range(n_samples):
        # Pick a traffic class
        traffic_type = np.random.choice(
            ['normal', 'dos', 'ddos', 'bruteforce', 'portscan', 'botnet', 'probe'], 
            p=[0.50, 0.15, 0.12, 0.06, 0.08, 0.04, 0.05]
        )
        
        # Default benign traffic properties
        duration = int(np.random.exponential(scale=2))
        proto = np.random.choice(protocols, p=[0.7, 0.2, 0.1])
        service = np.random.choice(services, p=[0.5, 0.2, 0.05, 0.05, 0.1, 0.1])
        src_bytes = int(np.random.lognormal(mean=6, sigma=1.5))
        dst_bytes = int(np.random.lognormal(mean=7, sigma=2.0))
        count = int(np.random.poisson(lam=3)) + 1
        srv_count = int(np.random.poisson(lam=2)) + 1
        serror_rate = float(np.random.beta(a=0.1, b=5))
        
        # Modify properties based on attack characteristics
        if traffic_type == 'dos':
            duration = int(np.random.uniform(10, 60))
            proto = 'tcp'
            service = 'private'
            src_bytes = int(np.random.uniform(1000, 5000))
            dst_bytes = int(np.random.uniform(0, 100))
            count = int(np.random.uniform(100, 500))
            srv_count = int(np.random.uniform(1, 10))
            serror_rate = float(np.random.uniform(0.8, 1.0))
            
        elif traffic_type == 'ddos':
            duration = 0
            proto = 'udp'
            service = 'private'
            src_bytes = int(np.random.uniform(64, 512))
            dst_bytes = 0
            count = int(np.random.uniform(500, 1000))
            srv_count = int(np.random.uniform(500, 1000))
            serror_rate = 0.0
            
        elif traffic_type == 'bruteforce':
            duration = int(np.random.uniform(5, 300))
            proto = 'tcp'
            service = np.random.choice(['ssh', 'ftp'])
            src_bytes = int(np.random.uniform(100, 500))
            dst_bytes = int(np.random.uniform(100, 500))
            count = int(np.random.uniform(20, 80))
            srv_count = int(np.random.uniform(20, 80))
            serror_rate = float(np.random.uniform(0.0, 0.2))
            
        elif traffic_type == 'portscan':
            duration = 0
            proto = 'tcp'
            service = 'private'
            src_bytes = 0
            dst_bytes = 0
            count = int(np.random.uniform(50, 200))
            srv_count = 1
            serror_rate = float(np.random.uniform(0.5, 0.9))
            
        elif traffic_type == 'botnet':
            duration = int(np.random.uniform(10, 1000))
            proto = 'tcp'
            service = 'http'
            src_bytes = int(np.random.uniform(500, 2000))
            dst_bytes = int(np.random.uniform(1000, 10000))
            count = int(np.random.uniform(5, 15))
            srv_count = int(np.random.uniform(5, 15))
            serror_rate = 0.0
            
        elif traffic_type == 'probe':
            duration = int(np.random.uniform(1, 5))
            proto = 'icmp'
            service = 'dns'
            src_bytes = 8
            dst_bytes = 8
            count = int(np.random.uniform(10, 50))
            srv_count = int(np.random.uniform(10, 50))
            serror_rate = 0.0

        data.append({
            'duration': duration,
            'protocol_type': proto,
            'service': service,
            'src_bytes': src_bytes,
            'dst_bytes': dst_bytes,
            'count': count,
            'srv_count': srv_count,
            'serror_rate': serror_rate,
            'label': traffic_type
        })
        
    return pd.DataFrame(data)

def main():
    print("Generating synthetic network traffic data...")
    df = generate_synthetic_data(6000)
    
    # Save a subset to a CSV in NIDS root directory for User Upload Simulation
    # Ensure there are some attacks in the sample
    sample_df = df.sample(150, random_state=42).copy()
    
    # Let's save the sample CSV in the parent directory
    root_path = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    sample_path = os.path.join(root_path, "sample_network_traffic.csv")
    sample_df.to_csv(sample_path, index=False)
    print(f"Sample traffic CSV exported to: {sample_path}")
    
    # Preprocessing for ML training
    # Encode protocol_type and service
    df_encoded = df.copy()
    
    # Protocol mapping
    proto_map = {'tcp': 0, 'udp': 1, 'icmp': 2}
    df_encoded['protocol_type'] = df_encoded['protocol_type'].map(proto_map)
    
    # Service mapping
    service_map = {'http': 0, 'dns': 1, 'ftp': 2, 'ssh': 3, 'smtp': 4, 'private': 5}
    df_encoded['service'] = df_encoded['service'].map(service_map).fillna(5).astype(int)
    
    # Features & Labels
    X = df_encoded.drop('label', axis=1)
    y = df_encoded['label']
    
    # Split
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    # Standardize
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # Train Random Forest Classifier
    print("Training Random Forest Threat Predictor model...")
    model = RandomForestClassifier(n_estimators=100, random_state=42, max_depth=12)
    model.fit(X_train_scaled, y_train)
    
    # Evaluate
    train_acc = model.score(X_train_scaled, y_train)
    test_acc = model.score(X_test_scaled, y_test)
    print(f"Model trained! Training Accuracy: {train_acc:.4f}, Testing Accuracy: {test_acc:.4f}")
    
    # Save the model artifacts with absolute paths
    base_dir = os.path.dirname(os.path.abspath(__file__))
    models_dir = os.path.join(base_dir, "models")
    os.makedirs(models_dir, exist_ok=True)
    
    model_path = os.path.join(models_dir, "model.pkl")
    scaler_path = os.path.join(models_dir, "scaler.pkl")
    
    joblib.dump(model, model_path)
    joblib.dump(scaler, scaler_path)
    print(f"Model saved to {model_path}")
    print(f"Scaler saved to {scaler_path}")

if __name__ == '__main__':
    main()
