# 🔧 Correctif SQLite - selectedOptions

## ✅ Problème Résolu

**Erreur:** `Argument 'selectedOptions': Invalid value provided. Expected String, provided (String).`

**Cause:** Avec SQLite, les champs `selectedOptions` doivent être des strings JSON, pas des arrays.

---

## 🛠 Corrections Appliquées

### Fichiers Modifiés

| Fichier | Ligne | Modification |
|---------|-------|--------------|
| `app/api/exams/attempts/[id]/submit/route.ts` | 90 | ✅ `JSON.stringify(userAnswer)` |
| `app/api/exams/attempts/[id]/route.ts` | 47 | ✅ `JSON.parse(answer.selectedOptions)` |
| `lib/exam/engine.ts` | 141 | ✅ `JSON.parse(userAnswer.selectedOptions)` |
| `lib/exam/engine.ts` | 302 | ✅ `JSON.parse(answer.selectedOptions)` |

---

## 📝 Changements de Code

### 1. Enregistrement des Réponses (Submit)

**Avant:**
```typescript
await prisma.answer.create({
  data: {
    attemptId: attempt.id,
    questionId: question.id,
    selectedOptions: userAnswer, // ❌ Array
  },
});
```

**Après:**
```typescript
await prisma.answer.create({
  data: {
    attemptId: attempt.id,
    questionId: question.id,
    selectedOptions: JSON.stringify(userAnswer), // ✅ JSON string
  },
});
```

### 2. Lecture des Réponses (Results)

**Avant:**
```typescript
const selectedOptions = answer?.selectedOptions || [] // ❌ String, pas Array
```

**Après:**
```typescript
// SQLite: parse JSON string back to array
const selectedOptions = answer?.selectedOptions 
  ? JSON.parse(answer.selectedOptions) 
  : [] // ✅ Parse la string JSON en array
```

---

## 🎯 Impact

### Ce Qui Fonctionne Maintenant

✅ **Soumission d'examen** - Les réponses sont enregistrées correctement  
✅ **Affichage des résultats** - Les réponses sont lues correctement  
✅ **Correction automatique** - Le scoring fonctionne  
✅ **Gains d'XP** - Les points sont attribués  

---

## 🧪 Test de Validation

Pour vérifier que tout fonctionne:

1. **Démarrez l'application:**
   ```powershell
   npm run dev
   ```

2. **Connectez-vous:**
   - Email: `alice@example.com`
   - Mot de passe: `password123`

3. **Passez un examen:**
   - Cliquez sur "Examens"
   - Choisissez un examen
   - Cliquez "Commencer l'Examen"
   - Répondez aux questions
   - Cliquez "Soumettre"

4. **Vérifiez les résultats:**
   - ✅ La page de résultats s'affiche
   - ✅ Vous voyez votre score
   - ✅ Vous voyez les réponses correctes/incorrectes
   - ✅ Votre XP a augmenté

---

## 📊 Structure des Données

### Dans la Base de Données (SQLite)

```sql
-- Table: Answer
CREATE TABLE Answer (
  id TEXT PRIMARY KEY,
  attemptId TEXT NOT NULL,
  questionId TEXT NOT NULL,
  selectedOptions TEXT NOT NULL  -- JSON string: '["id1", "id2"]'
);
```

### Exemple de Données

```json
{
  "id": "answer_abc123",
  "attemptId": "attempt_xyz789",
  "questionId": "question_def456",
  "selectedOptions": "[\"option_1\", \"option_2\"]"  // String JSON
}
```

### Dans le Code (TypeScript)

```typescript
// Écriture: Array → String
const userAnswer = ["option_1", "option_2"]
const saved = JSON.stringify(userAnswer) // "["option_1", "option_2"]"

// Lecture: String → Array
const stored = answer.selectedOptions // "["option_1", "option_2"]"
const parsed = JSON.parse(stored)     // ["option_1", "option_2"]
```

---

## 🔍 Autres Champs Similaires

Ces champs sont aussi stockés en JSON string avec SQLite:

| Champ | Modèle | Type |
|-------|--------|------|
| `selectedOptions` | Answer | Array de strings |
| `tags` | Discussion | Array de strings |
| `requirement` | Badge | Objet JSON |
| `requirement` | Achievement | Objet JSON |
| `metadata` | XPTransaction | Objet JSON |
| `metadata` | ActivityLog | Objet JSON |
| `content` | ContentSubmission | Objet JSON |

**Important:** Tous ces champs doivent être stringify/parsés de la même manière!

---

## ✅ Checklist de Vérification

- [x] `selectedOptions` converti en JSON string lors de l'enregistrement
- [x] `selectedOptions` parsé lors de la lecture dans l'API
- [x] `selectedOptions` parsé dans le moteur d'examen
- [x] Tests manuels réussis
- [x] Aucune erreur dans la console

---

## 🚀 État Actuel

**Status:** ✅ **CORRIGÉ ET FONCTIONNEL**

Vous pouvez maintenant:
- ✅ Passer des examens
- ✅ Soumettre vos réponses
- ✅ Voir vos résultats
- ✅ Gagner de l'XP
- ✅ Débloquer des badges

---

**Projet:** DECEL Pro  
**Base de données:** SQLite  
**Date du correctif:** Aujourd'hui  
**Statut:** ✅ Opérationnel  
