# Instructions pour résoudre "Erreur lors de la création de la culture"

## 🔍 Diagnostic du problème

Le backend fonctionne parfaitement (testé avec succès). L'erreur se produit car **vous n'êtes pas authentifié** dans le frontend.

## ✅ Solution en 3 étapes

### Étape 1 : Vérifier l'état d'authentification

1. Ouvrez votre navigateur sur http://localhost:5173
2. Appuyez sur **F12** pour ouvrir la console développeur
3. Dans l'onglet **Console**, collez et exécutez ce code :

```javascript
console.log('Token:', localStorage.getItem('token'));
console.log('User:', localStorage.getItem('user'));
```

Si les deux sont `null`, vous n'êtes **pas connecté**.

---

### Étape 2 : Se connecter avec le compte de test

**Option A : Via l'interface utilisateur**

1. Allez sur http://localhost:5173
2. Vous devriez être redirigé vers `/login`
3. Connectez-vous avec :
   - **Email** : `test@agricost.com`
   - **Password** : `password123`

**Option B : Via la console (si vous êtes déjà sur la page)**

1. Ouvrez la console (F12)
2. Collez et exécutez ce code :

```javascript
// Se connecter automatiquement via l'API
fetch('http://localhost:8080/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'test@agricost.com',
    password: 'password123'
  })
})
.then(res => res.json())
.then(data => {
  localStorage.setItem('token', data.token);
  localStorage.setItem('user', JSON.stringify({
    id: data.id,
    email: data.email,
    firstName: data.firstName,
    lastName: data.lastName,
    roles: data.roles
  }));
  console.log('✅ Connecté avec succès!');
  console.log('🔄 Rechargez la page (F5) pour voir les changements');
  alert('Connecté! Rechargez la page (F5)');
})
.catch(err => console.error('❌ Erreur:', err));
```

3. Rechargez la page (**F5**)

---

### Étape 3 : Créer une culture

Après vous être connecté :

1. Allez sur la page **"Mes Cultures"**
2. Cliquez sur **"Nouvelle Culture"**
3. Remplissez le formulaire :
   - Nom : `Blé Tendre`
   - Variété : `Apache`
   - Surface : `10.5`
   - Date de plantation : `2024-01-15`
   - Date de récolte : `2024-06-20`
4. Cliquez sur **"Créer la culture"**

✅ Ça devrait fonctionner maintenant !

---

## 🆕 Créer un nouveau compte (optionnel)

Si vous préférez créer votre propre compte :

1. Sur la page de login, cliquez sur **"S'inscrire gratuitement"**
2. Remplissez le formulaire d'inscription
3. Connectez-vous avec vos nouveaux identifiants

---

## 🐛 Si le problème persiste

Vérifiez la console du navigateur (F12 → onglet Console) pour voir les erreurs exactes. Copiez-moi le message d'erreur complet.
