import joblib, pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import CategoricalNB
from sklearn.preprocessing import KBinsDiscretizer
from sklearn.pipeline import make_pipeline
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix

# Preprocessing: buang label kosong, kolom indeks, dan baris duplikat
df = pd.read_csv("Phising_Detection_Dataset.csv").dropna(subset=["Phising"])
df = df.drop(columns="Unnamed: 0").drop_duplicates()
X, y = df.drop(columns="Phising"), df.Phising.astype(int)
print("Data bersih:", len(df), y.value_counts().to_dict())
X_latih, X_uji, y_latih, y_uji = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

# Diskretisasi fitur angka, lalu Categorical Naive Bayes
model = make_pipeline(KBinsDiscretizer(n_bins=20, encode="ordinal", strategy="quantile"),
                      CategoricalNB(min_categories=20))
pred = model.fit(X_latih, y_latih).predict(X_uji)
print("Akurasi:", round(accuracy_score(y_uji, pred), 4), "| tebak 'aman' semua:", round(1 - y_uji.mean(), 4))
print(confusion_matrix(y_uji, pred))
print(classification_report(y_uji, pred, target_names=["aman", "phishing"], digits=4))
joblib.dump(model, "model_url.joblib")
