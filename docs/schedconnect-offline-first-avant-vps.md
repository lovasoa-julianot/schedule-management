# SchedConnect --- Fonctionnement hors ligne et synchronisation automatique

## 1. Objet du document

Ce document décrit la fonctionnalité **Offline-First** à intégrer dans
SchedConnect avant son hébergement sur un serveur VPS.

L'application n'étant pas encore déployée sur un VPS, le développement
et les tests seront réalisés dans l'environnement actuel (local ou
réseau de développement). La fonctionnalité doit être conçue de manière
indépendante de l'hébergement afin de fonctionner de la même façon après
le futur déploiement.

Le but est de permettre aux utilisateurs de continuer à consulter et à
traiter les données autorisées de SchedConnect lorsque l'API backend est
temporairement inaccessible, puis de synchroniser automatiquement les
opérations locales lorsque le serveur redevient accessible.

## 2. Contexte technique de SchedConnect

L'architecture actuelle comprend les éléments suivants :

-   **Frontend Web :** React, utilisé notamment par les administrateurs
    et les responsables.
-   **Application mobile :** React Native, utilisée notamment par les
    enseignants.
-   **Backend :** API ASP.NET Core 8.
-   **Base de données :** MySQL.
-   **Environnement de développement :** services pouvant être exécutés
    localement, notamment avec Docker.

Le futur hébergement sur VPS n'est pas une condition préalable à
l'implémentation de cette fonctionnalité.

Le fonctionnement hors ligne sera principalement assuré par les
applications clientes, grâce à un stockage local sur chaque appareil.

## 3. Objectifs

La fonctionnalité doit permettre de :

1.  consulter les données qui ont déjà été téléchargées sur l'appareil ;
2.  effectuer hors ligne les opérations métier autorisées ;
3.  enregistrer localement chaque création, modification ou suppression
    ;
4.  conserver les opérations en attente même après la fermeture et la
    réouverture de l'application ;
5.  détecter le retour de l'accès au backend ;
6.  envoyer automatiquement les opérations en attente à l'API ;
7.  récupérer les modifications effectuées par les autres utilisateurs ;
8.  détecter et signaler les conflits ;
9.  afficher clairement l'état de connexion et de synchronisation.

**Principe fondamental :** une opération effectuée hors ligne est
d'abord enregistrée sur l'appareil. Elle n'est considérée comme
enregistrée dans la base centrale qu'après confirmation du backend.

## 4. Ce que signifie « hors ligne » dans ce projet

Il faut distinguer trois situations :

### 4.1. Internet indisponible, serveur toujours accessible sur le réseau local

Si l'ordinateur hébergeant l'API et le périphérique utilisateur sont sur
le même réseau local, il est possible que l'application continue à
joindre l'API même si l'accès à Internet est coupé.

Dans ce cas, SchedConnect peut continuer à fonctionner en mode connecté
au serveur local. Ce n'est pas nécessairement le mode hors ligne.

### 4.2. API backend inaccessible

Si le périphérique ne peut plus joindre l'API (coupure réseau, serveur
arrêté, problème de réseau local ou API indisponible), l'application
doit utiliser ses données locales et enregistrer les opérations dans sa
file d'attente.

C'est ce cas que le mécanisme Offline-First doit couvrir.

### 4.3. Première utilisation sans connexion

Un appareil qui n'a jamais chargé SchedConnect et n'a jamais téléchargé
ses données ne peut pas disposer spontanément de l'ensemble des données
métier hors ligne.

La première initialisation nécessite donc un accès au backend.
L'application doit ensuite télécharger les données utiles au compte et à
son rôle.

## 5. Architecture cible

L'architecture centrale de SchedConnect reste inchangée :

-   React pour le Web ;
-   React Native pour le Mobile ;
-   ASP.NET Core 8 pour l'API ;
-   MySQL pour la base de données centrale.

La fonctionnalité ajoute un stockage local et un moteur de
synchronisation dans chaque application cliente.

``` text
+---------------------------------------------------------+
|                    APPAREIL WEB                         |
|                                                         |
|  Application React / PWA                                |
|       |                                                 |
|       +---- Service Worker : cache des ressources       |
|       |                                                 |
|       +---- IndexedDB (via Dexie.js)                    |
|       |       - données métier téléchargées             |
|       |       - file d'attente des opérations            |
|       |       - métadonnées de synchronisation           |
|       |                                                 |
|       +---- Moteur de synchronisation Web                |
|                                                         |
+---------------------------+-----------------------------+
                            |
                       API REST / HTTPS
                            |
+---------------------------v-----------------------------+
|                 BACKEND ASP.NET CORE 8                  |
|                                                         |
|  API métier                                             |
|  API de synchronisation                                 |
|  Authentification et autorisations                      |
|  Validation des données et gestion des conflits        |
|                                                         |
+---------------------------+-----------------------------+
                            |
+---------------------------v-----------------------------+
|                         MYSQL                           |
|                                                         |
|  Données métier                                         |
|  Journal des changements                                |
|  Historique des opérations de synchronisation           |
|                                                         |
+---------------------------------------------------------+

+---------------------------------------------------------+
|                  APPAREIL MOBILE                        |
|                                                         |
|  Application React Native                               |
|       |                                                 |
|       +---- SQLite : données locales                    |
|       |       - données métier téléchargées             |
|       |       - file d'attente des opérations            |
|       |       - métadonnées de synchronisation           |
|       |                                                 |
|       +---- NetInfo : état de connectivité               |
|       +---- Moteur de synchronisation Mobile            |
|                                                         |
+---------------------------------------------------------+
```

Le Web et le Mobile utilisent des stockages locaux différents, mais
partagent le même protocole de synchronisation avec l'API.

## 6. Technologies proposées

  -----------------------------------------------------------------------
  Partie                  Technologie             Utilité
  ----------------------- ----------------------- -----------------------
  Application Web         React                   Interface utilisateur

  Mode installable Web    PWA                     Chargement de
                                                  l'application sans
                                                  réseau

  Cache des ressources    Service Worker          Cache HTML, CSS,
  Web                                             JavaScript et
                                                  ressources statiques

  Base locale Web         IndexedDB               Données métier locales

  Accès à IndexedDB       Dexie.js                Simplifier les lectures
                                                  et écritures

  Application Mobile      React Native            Interface mobile
                                                  existante

  Base locale Mobile      SQLite                  Données métier locales

  Détection réseau Mobile NetInfo                 Détecter les
                                                  changements de
                                                  connectivité

  API                     ASP.NET Core 8          Validation et
                                                  synchronisation

  Base centrale           MySQL                   Référentiel central

  Échange                 API REST                Push et Pull des
                                                  modifications
  -----------------------------------------------------------------------

Le Service Worker ne remplace pas IndexedDB : il met en cache les
ressources nécessaires au chargement de l'application, tandis
qu'IndexedDB conserve les données métier.

Pour le mobile, SQLite est utilisé à la place d'IndexedDB. Les
bibliothèques exactes devront être choisies en fonction de la version de
React Native et de la configuration actuelle du projet.

## 7. Périmètre fonctionnel

L'objectif est de rendre toutes les fonctionnalités métier autorisées
disponibles hors ligne, sur le Web et le Mobile.

Le périmètre exact doit être établi à partir des modèles, des
contrôleurs, des services et des rôles réellement présents dans le
projet.

Les données susceptibles d'être mises en cache comprennent notamment :

-   utilisateurs et profils, dans la limite des informations nécessaires
    ;
-   départements ;
-   filières ;
-   niveaux ;
-   enseignants ;
-   matières ;
-   salles ;
-   emplois du temps ;
-   affectations et relations nécessaires ;
-   paramètres métier nécessaires au fonctionnement local.

Toutes les données ne doivent pas être téléchargées sur tous les
appareils. Le backend doit appliquer les autorisations et limiter le
téléchargement au périmètre de l'utilisateur.

Les opérations hors ligne peuvent comprendre les créations,
modifications et suppressions autorisées. Les opérations exigeant une
vérification serveur en temps réel ou un service externe peuvent être
désactivées ou proposées en mode dégradé.

## 8. Fonctionnement en ligne, hors ligne et lors de la reconnexion

### 8.1. Première initialisation en ligne

Lorsqu'un utilisateur ouvre SchedConnect avec un accès au backend :

1.  il s'authentifie ;
2.  l'application récupère son profil et ses autorisations ;
3.  elle télécharge les données nécessaires à son rôle ;
4.  elle enregistre ces données dans le stockage local ;
5.  elle conserve le curseur ou la version de synchronisation reçue.

Cette étape prépare l'utilisation hors ligne.

### 8.2. Fonctionnement hors ligne

Lorsque l'API n'est plus accessible :

1.  l'application charge les ressources Web mises en cache, si
    nécessaire ;
2.  elle lit les données métier depuis IndexedDB ou SQLite ;
3.  elle permet les opérations autorisées ;
4.  elle enregistre chaque modification localement ;
5.  elle ajoute une opération à la file d'attente ;
6.  elle informe l'utilisateur que les modifications ne sont pas encore
    synchronisées.

Une opération hors ligne ne doit jamais être présentée comme
définitivement enregistrée sur le serveur.

### 8.3. Retour de l'accès au backend

Lorsque l'API redevient accessible :

1.  le moteur de synchronisation vérifie l'accessibilité réelle du
    backend ;
2.  il récupère les opérations en attente ;
3.  il les envoie à l'API par lots ou dans un ordre contrôlé ;
4.  le backend vérifie l'identité, les permissions, les versions et les
    règles métier ;
5.  le backend enregistre les opérations valides dans MySQL ;
6.  il renvoie un résultat explicite pour chaque opération ;
7.  le client marque uniquement les opérations confirmées comme
    synchronisées ;
8.  le client récupère les changements réalisés par les autres
    utilisateurs ;
9.  les données locales sont actualisées.

Si une opération échoue ou rencontre un conflit, elle ne doit pas être
supprimée silencieusement.

## 9. Stockage local

Chaque application doit disposer de trois ensembles de données logiques.

### 9.1. Données métier

Elles représentent la copie locale des données nécessaires à
l'utilisateur.

Exemples :

``` text
enseignants
matieres
salles
filieres
niveaux
departements
emplois_temps
affectations
```

Les noms et les structures définitifs devront correspondre aux entités
existantes dans le projet.

### 9.2. File d'attente des opérations

Chaque opération locale doit être conservée avec au minimum :

-   un identifiant UUID unique ;
-   le type d'entité ;
-   l'identifiant de l'entité ;
-   l'action : CREATE, UPDATE ou DELETE ;
-   les données nécessaires à l'opération ;
-   la version sur laquelle l'opération est basée ;
-   la date de création ;
-   l'état de synchronisation ;
-   les éventuelles dépendances avec d'autres opérations.

Exemple :

``` json
{
  "operationId": "b5eab8c4-2f7b-4c63-a0d5-ff2e6c09c201",
  "entity": "emploi_temps",
  "entityId": "a2b7d8e0-...",
  "action": "UPDATE",
  "baseVersion": 4,
  "payload": {
    "heureDebut": "10:00",
    "heureFin": "12:00"
  },
  "status": "PENDING",
  "createdAt": "2026-11-27T15:00:00Z"
}
```

États possibles :

-   `PENDING` : en attente ;
-   `PROCESSING` : en cours de traitement ;
-   `SYNCED` : confirmé par le serveur ;
-   `CONFLICT` : conflit détecté ;
-   `FAILED` : erreur nécessitant un traitement ou une nouvelle
    tentative.

### 9.3. Métadonnées

Conserver notamment :

-   la date de la dernière synchronisation réussie ;
-   le dernier curseur reçu du serveur ;
-   l'identifiant du périphérique ;
-   le nombre d'opérations en attente ;
-   la dernière erreur de synchronisation ;
-   le compte auquel les données locales sont associées.

## 10. API de synchronisation à développer

Le backend ASP.NET Core 8 doit exposer des routes spécifiques. Les
routes ci-dessous sont des propositions à adapter aux conventions
actuelles de l'API.

  ----------------------------------------------------------------------------------
  Méthode                 Route indicative                   Fonction
  ----------------------- ---------------------------------- -----------------------
  GET                     `/api/sync/bootstrap`              Télécharger les données
                                                             initiales

  POST                    `/api/sync/push`                   Envoyer les opérations
                                                             locales

  GET                     `/api/sync/pull?cursor={cursor}`   Récupérer les
                                                             modifications distantes

  GET                     `/api/sync/status`                 Consulter l'état de
                                                             synchronisation
  ----------------------------------------------------------------------------------

### 10.1. Bootstrap

Le Bootstrap prépare le stockage local à partir des données auxquelles
l'utilisateur a droit.

Il doit être paginé si le volume de données est important et renvoyer un
curseur de départ cohérent.

### 10.2. Push

Le Push reçoit une ou plusieurs opérations locales.

Le backend doit :

-   authentifier l'utilisateur ;
-   vérifier ses autorisations ;
-   vérifier l'identifiant unique de chaque opération ;
-   empêcher le traitement multiple d'une même opération ;
-   vérifier les versions ;
-   appliquer les validations métier ;
-   utiliser des transactions MySQL ;
-   retourner le résultat de chaque opération.

### 10.3. Pull

Le Pull renvoie les changements réalisés depuis le dernier curseur
connu.

Le serveur doit disposer d'un journal de changements fiable. Les
suppressions doivent également être représentées dans ce journal afin
que les appareils puissent supprimer les données locales
correspondantes.

## 11. Organisation du backend

Créer un module de synchronisation dans l'API existante, sans remplacer
les contrôleurs métier actuels.

Structure indicative :

``` text
backend/
└── edt_api/
    ├── Controllers/
    │   └── SyncController.cs
    │
    ├── Services/
    │   └── Sync/
    │       ├── SyncService.cs
    │       ├── SyncBootstrapService.cs
    │       ├── SyncPushService.cs
    │       ├── SyncPullService.cs
    │       ├── ConflictResolver.cs
    │       └── SyncValidator.cs
    │
    ├── DTOs/
    │   └── Sync/
    │       ├── SyncOperationDto.cs
    │       ├── SyncPushRequest.cs
    │       ├── SyncPushResponse.cs
    │       ├── SyncPullResponse.cs
    │       └── SyncConflictDto.cs
    │
    └── Models/
        └── Sync/
            ├── SyncDevice.cs
            ├── SyncOperation.cs
            └── SyncChangeLog.cs
```

Cette structure est indicative. Elle doit être adaptée à l'organisation
réelle du backend et au `DbContext` existant.

## 12. Tables centrales de synchronisation

Trois ensembles de données sont recommandés côté serveur.

### 12.1. SyncDevices

Identifie les appareils associés aux comptes.

Champs indicatifs :

-   `Id` ;
-   `UserId` ;
-   `DeviceName` ;
-   `Platform` ;
-   `LastSyncAt` ;
-   `IsActive`.

### 12.2. SyncOperations

Conserve les résultats des opérations reçues et permet d'assurer
l'idempotence.

Champs indicatifs :

-   `Id` ;
-   `OperationId` ;
-   `UserId` ;
-   `DeviceId` ;
-   `EntityType` ;
-   `EntityId` ;
-   `Action` ;
-   `Status` ;
-   `CreatedAt` ;
-   `ProcessedAt`.

Une contrainte d'unicité doit protéger l'identifiant d'opération dans le
périmètre défini par le protocole.

### 12.3. SyncChangeLogs

Conserve les changements métier à transmettre aux autres appareils.

Champs indicatifs :

-   `Id` ou curseur séquentiel ;
-   `EntityType` ;
-   `EntityId` ;
-   `Operation` ;
-   `EntityVersion` ;
-   `CreatedAt`.

Le changement métier et son entrée dans le journal doivent être
enregistrés de façon cohérente, idéalement dans la même transaction.

## 13. Gestion des conflits

Un conflit se produit lorsqu'une donnée est modifiée sur plusieurs
appareils avant que toutes les modifications aient été synchronisées.

La stratégie recommandée est le contrôle optimiste de concurrence.

Chaque entité modifiable possède une version. Le client envoie la
version connue au moment de la modification (`baseVersion`).

-   Si la version correspond à celle du serveur, la modification peut
    être validée.
-   Si la version a changé, le serveur renvoie un conflit.
-   Le client présente les différences et permet une résolution
    contrôlée.

Pour les emplois du temps, le backend doit aussi vérifier les règles
métier : disponibilité des enseignants, disponibilité des salles,
horaires et chevauchements.

Il ne faut pas utiliser une règle automatique « dernière modification
reçue gagnante » pour toutes les données.

Les dépendances entre opérations doivent être respectées. Par exemple,
la création d'une matière doit être traitée avant la création d'un
emploi du temps qui la référence.

## 14. Synchronisation automatique

La synchronisation doit être déclenchée par plusieurs événements :

-   au démarrage de l'application si le backend est accessible ;
-   lorsqu'une opération est ajoutée alors que le backend est accessible
    ;
-   lorsque le réseau revient ;
-   lorsque l'utilisateur revient sur l'application ;
-   périodiquement pendant que l'application est active, si nécessaire.

Pour le Web, les événements `online` et `offline` peuvent signaler un
changement de connectivité, mais ils ne garantissent pas que l'API est
accessible. Une vérification réelle du backend est nécessaire.

La Background Sync API peut être utilisée lorsque le navigateur la prend
en charge, mais ne doit pas être la seule méthode.

Pour React Native, NetInfo permet de suivre la connectivité. Les
systèmes mobiles peuvent suspendre une application inactive : il faut
donc aussi synchroniser au retour au premier plan.

Prévoir des tentatives répétées avec temporisation progressive et ne pas
supprimer une opération tant que son succès n'a pas été confirmé.

## 15. Interface utilisateur

L'interface doit rendre l'état de connexion et de synchronisation
compréhensible.

Messages possibles :

  -----------------------------------------------------------------------
  État                                Message
  ----------------------------------- -----------------------------------
  En ligne et synchronisé             Toutes les données sont
                                      synchronisées

  Hors ligne                          Mode hors ligne --- les
                                      modifications sont enregistrées sur
                                      cet appareil

  En attente                          X modifications en attente de
                                      synchronisation

  Synchronisation                     Synchronisation en cours

  Conflit                             Certaines modifications nécessitent
                                      votre intervention

  Erreur                              Synchronisation impossible ---
                                      nouvelle tentative prévue
  -----------------------------------------------------------------------

Prévoir un indicateur visible dans l'application et un panneau de suivi
présentant :

-   la dernière synchronisation réussie ;
-   le nombre d'opérations en attente ;
-   les opérations en erreur ;
-   les conflits à résoudre ;
-   une action de synchronisation manuelle.

## 16. Sécurité

Le stockage local introduit des copies de données métier sur les
périphériques.

Mesures nécessaires :

-   ne jamais enregistrer les mots de passe dans la base locale ;
-   télécharger uniquement les données nécessaires au rôle et au compte
    ;
-   vérifier les autorisations à chaque synchronisation côté serveur ;
-   gérer l'expiration des sessions et des jetons ;
-   protéger les données sensibles stockées localement ;
-   prévoir une politique de déconnexion qui ne supprime pas
    silencieusement des opérations en attente ;
-   éviter de mettre en cache les réponses API authentifiées sans
    stratégie de sécurité adaptée.

Le serveur reste l'autorité pour les permissions et la validation finale
des données.

## 17. Développement avant l'hébergement VPS

La fonctionnalité doit être développée et testée avant le déploiement
sur VPS.

### 17.1. Environnement local

Le développement peut continuer avec l'environnement existant :

-   frontend React lancé localement ;
-   backend ASP.NET Core 8 lancé localement ou dans Docker ;
-   MySQL local ou dans Docker ;
-   application mobile exécutée sur émulateur ou appareil physique.

Aucun VPS n'est nécessaire pour développer le stockage local, les
repositories, la file d'attente ou le moteur de synchronisation.

### 17.2. Tests sur ordinateur

Pour simuler une coupure :

1.  démarrer le frontend, l'API et MySQL ;
2.  ouvrir SchedConnect et télécharger les données ;
3.  couper l'accès réseau du navigateur ou rendre l'API inaccessible ;
4.  effectuer des opérations ;
5.  vérifier leur présence dans IndexedDB ;
6.  rétablir l'accès à l'API ;
7.  vérifier que les opérations sont envoyées et enregistrées dans
    MySQL.

Il est possible de simuler une indisponibilité de l'API en arrêtant
temporairement le backend, sans arrêter le frontend déjà chargé. Il faut
aussi tester le cas où le frontend doit être rechargé hors ligne, afin
de vérifier le cache PWA.

### 17.3. Tests sur mobile

Pour un appareil physique, le backend de développement doit être
accessible depuis le téléphone via une adresse réseau adaptée.
`localhost` sur le téléphone désigne le téléphone lui-même, et non
l'ordinateur de développement.

Après avoir téléchargé les données, couper la connexion ou rendre l'API
inaccessible, effectuer des opérations autorisées, puis rétablir l'accès
au backend et vérifier la synchronisation.

### 17.4. Indépendance vis-à-vis de l'hébergement

Les URL du backend doivent être configurées par environnement :

-   développement local ;
-   tests ;
-   production sur VPS.

Le moteur de synchronisation ne doit pas dépendre d'une adresse IP ou
d'un nom de domaine codé en dur.

Le futur hébergement changera principalement la configuration de l'URL
de l'API, du HTTPS et des paramètres de déploiement. Il ne doit pas
nécessiter de reconstruire le mécanisme Offline-First.

## 18. Plan d'implémentation

Le développement est recommandé dans l'ordre suivant.

  -----------------------------------------------------------------------
  Phase                   Travaux                 Livrable
  ----------------------- ----------------------- -----------------------
  1\. Audit               Examiner les modèles EF Périmètre et
                          Core, DbContext,        dépendances documentés
                          contrôleurs, services,  
                          rôles et relations      

  2\. Protocole           Définir UUID, versions, Contrat de
                          curseurs, format des    synchronisation
                          opérations et réponses  

  3\. Backend             Ajouter le module Sync, API de synchronisation
                          les tables, Bootstrap,  testable
                          Push, Pull et           
                          validations             

  4\. Web local           Ajouter PWA, Service    Web chargeable et
                          Worker, IndexedDB et    données stockées
                          Dexie.js                localement

  5\. Web métier          Adapter les             Gestion métier Web hors
                          repositories et         ligne
                          opérations CRUD         

  6\. Web Sync            Ajouter la file         Synchronisation Web
                          d'attente, Push/Pull,   
                          reprises et indicateurs 

  7\. Mobile local        Ajouter SQLite et les   Données mobiles
                          repositories            stockées localement

  8\. Mobile Sync         Ajouter NetInfo, file   Synchronisation Mobile
                          d'attente et moteur de  
                          synchronisation         

  9\. Conflits            Ajouter versionnement,  Cohérence
                          détection et résolution multi-appareils

  10\. Tests              Tester coupures,        Fonctionnalité validée
                          doublons, conflits,     
                          erreurs et              
                          autorisations           

  11\. Préparation        Configurer les          Application prête pour
  production              environnements, HTTPS,  VPS
                          migrations et           
                          sauvegardes             
  -----------------------------------------------------------------------

Il est conseillé de commencer par une entité métier pilote, par exemple
les emplois du temps et leurs référentiels nécessaires, puis d'étendre
le mécanisme aux autres entités. Le périmètre final reste bien
l'ensemble des fonctionnalités autorisées.

## 19. Tests et critères d'acceptation

La fonctionnalité doit satisfaire au minimum les scénarios suivants :

  -----------------------------------------------------------------------
  Test                    Action                  Résultat attendu
  ----------------------- ----------------------- -----------------------
  T01                     Télécharger les données Les données utiles sont
                          en ligne                stockées localement

  T02                     Rendre l'API            L'application reste
                          inaccessible            utilisable avec les
                                                  données disponibles

  T03                     Consulter une donnée    La donnée s'affiche
                          téléchargée             hors ligne

  T04                     Créer ou modifier une   La modification est
                          donnée hors ligne       enregistrée localement

  T05                     Fermer puis rouvrir     Les données et
                          l'application hors      opérations en attente
                          ligne                   sont conservées

  T06                     Rétablir l'accès à      La synchronisation
                          l'API                   démarre automatiquement

  T07                     Vérifier la base MySQL  Les opérations
                                                  confirmées sont
                                                  présentes

  T08                     Envoyer deux fois la    Aucun doublon métier
                          même opération          n'est créé

  T09                     Modifier la même donnée Le conflit est détecté
                          sur deux appareils      

  T10                     Interrompre une         Les opérations non
                          synchronisation         confirmées restent en
                                                  attente

  T11                     Utiliser un compte sans Le serveur refuse
                          autorisation            l'opération

  T12                     Créer des entités liées Les dépendances sont
                          hors ligne              respectées lors de
                                                  l'envoi

  T13                     Récupérer une           La donnée supprimée est
                          suppression distante    retirée du stockage
                                                  local

  T14                     Utiliser l'application  Les opérations sont
                          après expiration de     conservées et la
                          session                 réauthentification est
                                                  demandée si nécessaire
  -----------------------------------------------------------------------

## 20. Risques et limites à prendre en compte

-   Une donnée jamais téléchargée n'est pas disponible hors ligne.
-   Le stockage local peut être effacé par le navigateur, le système ou
    l'utilisateur.
-   Les opérations non synchronisées peuvent être perdues si
    l'utilisateur efface les données de l'application ou perd son
    appareil.
-   Une application mobile suspendue ne peut pas garantir une
    synchronisation immédiate en arrière-plan.
-   Le retour du réseau ne garantit pas que le backend est disponible.
-   Les conflits métier doivent être traités explicitement.
-   Les données locales doivent être isolées entre les comptes et les
    sessions.
-   Le volume de données téléchargées doit être maîtrisé.

Le stockage local n'est pas une sauvegarde permanente. La base MySQL
centrale et ses sauvegardes restent indispensables.

## 21. Conclusion

La fonctionnalité Offline-First peut être développée dès maintenant,
avant l'hébergement de SchedConnect sur un VPS.

Elle repose sur trois éléments complémentaires :

1.  un stockage local dans chaque application cliente ;
2.  un moteur de synchronisation commun dans son protocole, mais adapté
    au Web et au Mobile ;
3.  une API ASP.NET Core 8 capable de recevoir les opérations, de
    valider les données, de gérer les conflits et de transmettre les
    changements distants.

Le frontend React utilisera PWA, Service Worker, IndexedDB et Dexie.js.
L'application React Native utilisera SQLite et NetInfo. Le backend et
MySQL resteront la source centrale des données partagées.

Le développement doit commencer par un audit du code existant, puis par
la définition du protocole de synchronisation et son implémentation côté
backend. Il se poursuivra par le Web, le Mobile et les tests
multi-appareils.

**Décision principale :** concevoir la fonctionnalité indépendamment de
l'infrastructure d'hébergement. Elle doit fonctionner avec l'API locale
pendant le développement et avec l'API hébergée sur VPS après le
déploiement, sans changement de logique métier ou de protocole de
synchronisation.
