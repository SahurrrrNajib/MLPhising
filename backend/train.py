import joblib, pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline
from sklearn.model_selection import cross_val_predict, StratifiedKFold
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
from preprocess import preprocess

df = pd.read_csv("dataset_id.csv").fillna("")
X = [preprocess(s, j, b) for s, j, b in zip(df.pengirim, df.subjek, df.isi)]
y = df.label
model = make_pipeline(TfidfVectorizer(ngram_range=(1, 2)), MultinomialNB(alpha=0.5))
pred = cross_val_predict(model, X, y, cv=StratifiedKFold(5, shuffle=True, random_state=42))
print("Jumlah data:", len(df))
print("Akurasi:", round(accuracy_score(y, pred), 4))
print(confusion_matrix(y, pred))
print(classification_report(y, pred, target_names=["aman", "phishing"]))
joblib.dump(model.fit(X, y), "model.joblib")
print("Model tersimpan: model.joblib")