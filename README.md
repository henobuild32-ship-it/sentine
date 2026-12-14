# SENTINELLE

PWA mobile de suivi des gardes d'une résidence privée. Le projet est séparé dans son propre dossier et conserve les données dans IndexedDB pour rester utilisable hors ligne.

## Démarrer

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```

Ouvrir l'adresse Vite affichée, créer les deux comptes au premier lancement, puis ajouter l'application à l'écran d'accueil Android depuis le menu du navigateur. Pour une installation réelle, publier le dossier `dist` sur un hébergement HTTPS.

Au premier lancement, définissez les deux noms, identifiants et mots de passe. Il n'y a que deux espaces. Ces comptes sont locaux à ce navigateur et à cet appareil. Une sauvegarde JSON par sentinelle contient les pointages, observations et audios; gardez-la sur un support sûr et restaurez-la sur le même compte.

## Supabase

L'URL fournie est préremplie : `https://apurbucnbzkjtfunphty.supabase.co`.

1. Dupliquez `.env.example` sous le nom `.env.local`.
2. Remplacez `VITE_SUPABASE_ANON_KEY` par la clé publique `anon` du projet. Ne mettez jamais la clé `service_role` dans l'application.
3. Exécutez `supabase/schema.sql` dans l'éditeur SQL de Supabase. Le script prépare les tables protégées par RLS et le compartiment privé des vocaux.
4. Dans Supabase Auth, créez exactement deux utilisateurs, avec l'adresse `<identifiant-local>@sentinelle.app` et le même mot de passe que l'espace local correspondant. Ajoutez leur profil dans `sentinel_profiles` (ID égal à l'ID Auth, `guard_slot` 1 et 2). Désactivez les inscriptions publiques.

Après la configuration, une connexion locale en ligne ouvre aussi la session Supabase. Le bouton « Synchroniser » dans les paramètres récupère ou envoie les cycles, pointages, observations, journaux d'audit et fichiers audio du compte authentifié. Si Supabase n'est pas configuré ou Internet est absent, les opérations locales continuent.

## Fonctionnalités

- PWA installable et cache hors ligne de l'interface.
- Deux comptes locaux, mots de passe dérivés par PBKDF2 et séparation des données par sentinelle. Supabase Auth conserve la même séparation côté cloud.
- Cycle de trois jours, pointages avec confirmation et journal des corrections.
- Observations classées par catégorie, notes vocales enregistrées localement, lecture et partage natif.
- Rapport quotidien et PDF de cycle, avec pointages, observations, bilan et index vocal (les audios restent des pièces jointes séparées).
- Messages WhatsApp préparés, file d'envoi locale, état en ligne/hors ligne.
- Export et restauration d'une sauvegarde JSON incluant les fichiers audio.
- Synchronisation Supabase authentifiée des journaux et des audios, protégée par les règles RLS et le bucket privé.

WhatsApp s'ouvre pour le message texte ou le sélecteur natif pour le PDF et l'audio. L'application ne peut pas confirmer que le destinataire a reçu le contenu : il faut terminer le partage dans WhatsApp. Si le navigateur ne prend pas en charge le partage de fichier, le fichier est téléchargé pour être joint manuellement.

## Configuration du dépôt GitHub

Le dépôt distant prévu est `https://github.com/henobuild32-ship-it/sentine.git`. Après création et révision du projet :

```bash
git init
git add .
git commit -m "Initialise SENTINELLE PWA"
git branch -M main
git remote add origin https://github.com/henobuild32-ship-it/sentine.git
git push -u origin main
```

Le fichier `.env.local` est ignoré par Git.
