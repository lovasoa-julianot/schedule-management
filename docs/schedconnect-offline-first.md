# Fonctionnalité Offline-First et synchronisation automatique --- SchedConnect

## 1. Présentation

### 1.1. Contexte

SchedConnect est une application de gestion des emplois du temps. Son
architecture actuelle repose sur :

-   un frontend web développé avec React pour les administrateurs et les
    responsables ;
-   une application mobile React Native destinée notamment aux
    enseignants ;
-   une API backend développée avec ASP.NET Core 8 ;
-   une base de données MySQL ;
-   un hébergement centralisé sur un VPS, où le frontend, le backend et
    MySQL peuvent être déployés sur le même serveur.

Dans son fonctionnement classique, les applications clientes
communiquent avec l'API backend via Internet. Si la connexion Internet
est interrompue, les utilisateurs ne peuvent plus accéder aux
fonctionnalités qui nécessitent le serveur.

Cette dépendance constitue une limite, notamment lorsque les
responsables doivent consulter ou modifier des emplois du temps malgré
une coupure de connexion.

### 1.2. Objectif de la fonctionnalité

L'objectif est de faire évoluer SchedConnect vers une architecture
**Offline-First**. L'application doit rester utilisable lorsque le
réseau est indisponible, enregistrer localement les opérations réalisées
par l'utilisateur, puis synchroniser automatiquement ces opérations avec
le serveur dès que la connexion est rétablie.

La base MySQL distante reste la source centrale des données partagées.
Le stockage local sert de relais temporaire et permet de poursuivre le
travail en l'absence de réseau.

### 1.3. Résultat attendu

L'utilisateur doit pouvoir :

1.  ouvrir SchedConnect et consulter les données précédemment
    téléchargées ;
2.  continuer à effectuer les opérations autorisées même sans Internet ;
3.  retrouver immédiatement ses modifications dans l'interface ;
4.  fermer puis rouvrir l'application sans perdre les opérations
    locales, dans les limites de conservation du stockage du
    périphérique ;
5.  laisser l'application synchroniser les opérations en attente lorsque
    le réseau revient ;
6.  connaître l'état de synchronisation et les éventuelles erreurs ou
    conflits.

------------------------------------------------------------------------

## 2. Principe de fonctionnement

Le fonctionnement repose sur deux environnements complémentaires.

### 2.1. En ligne

Lorsque le réseau est disponible :

-   le frontend communique avec l'API ASP.NET Core 8 ;
-   l'API lit et modifie les données dans MySQL ;
-   les données nécessaires sont également enregistrées ou actualisées
    dans le stockage local du périphérique ;
-   les opérations réalisées sont confirmées par le serveur.

### 2.2. Hors ligne

Lorsque le réseau est indisponible :

-   l'application charge les ressources déjà mises en cache ;
-   elle lit les données métier disponibles dans sa base locale ;
-   les opérations autorisées sont enregistrées dans cette base locale ;
-   chaque création, modification ou suppression est ajoutée à une file
    d'attente de synchronisation ;
-   l'interface indique que les modifications sont en attente de
    synchronisation.

**Important :** le mode hors ligne ne permet pas d'accéder à des données
qui n'ont jamais été téléchargées sur le périphérique. Les données
nécessaires doivent donc être préparées et synchronisées à l'avance.

### 2.3. Retour en ligne

Lorsque la connexion revient :

1.  l'application détecte le retour du réseau ;
2.  le moteur de synchronisation récupère les opérations en attente ;
3.  il les transmet à l'API backend ;
4.  l'API authentifie l'utilisateur et vérifie ses droits ;
5.  l'API valide les données et applique les modifications dans MySQL ;
6.  l'API renvoie le résultat de chaque opération ;
7.  le client marque les opérations confirmées comme synchronisées ;
8.  le client récupère les éventuelles mises à jour distantes ;
9.  les données locales sont actualisées.

Une opération ne doit pas être supprimée de la file d'attente simplement
parce qu'une requête a été envoyée. Elle ne peut être considérée comme
synchronisée qu'après confirmation explicite du serveur.

------------------------------------------------------------------------

## 3. Architecture cible

### 3.1. Vue d'ensemble

``` text
                   PERIPHERIQUE UTILISATEUR
+-------------------------------------------------------+
|                                                       |
|  Application React / PWA ou React Native              |
|  +-------------------------------------------------+  |
|  | Interface utilisateur                           |  |
|  | Gestion de l'état et des opérations métier      |  |
|  +-------------------------+-----------------------+  |
|                            |                          |
|  +-------------------------v-----------------------+  |
|  | Couche d'accès aux données                      |  |
|  | - Lecture locale                                |  |
|  | - Ecriture locale                               |  |
|  | - Appels API en ligne                           |  |
|  +-------------------------+-----------------------+  |
|                            |                          |
|  +-------------------------v-----------------------+  |
|  | Stockage local                                  |  |
|  | - Données métier téléchargées                   |  |
|  | - File d'attente des opérations                 |  |
|  | - Métadonnées de synchronisation                |  |
|  +-------------------------+-----------------------+  |
|                            |                          |
|  +-------------------------v-----------------------+  |
|  | Moteur de synchronisation                       |  |
|  | - Détection réseau                              |  |
|  | - Envoi des opérations                          |  |
|  | - Gestion des erreurs et conflits               |  |
|  +-------------------------------------------------+  |
|                                                       |
+----------------------------+--------------------------+
                             |
                       Internet / HTTPS
                             |
+----------------------------v--------------------------+
|                         VPS                           |
|                                                       |
|  +-------------------------------------------------+  |
|  | Frontend React (distribution de l'application)  |  |
|  +-------------------------------------------------+  |
|                                                       |
|  +-------------------------------------------------+  |
|  | API ASP.NET Core 8                              |  |
|  | - Authentification et autorisations             |  |
|  | - API métier                                    |  |
|  | - API de synchronisation                        |  |
|  | - Validation et gestion des conflits            |  |
|  +-------------------------+-----------------------+  |
|                            |                          |
|  +-------------------------v-----------------------+  |
|  | MySQL                                           |  |
|  | Base de données centrale                        |  |
|  +-------------------------------------------------+  |
|                                                       |
+-------------------------------------------------------+
```

### 3.2. Le VPS reste inchangé dans son principe

Il n'est pas nécessaire d'ajouter un deuxième serveur pour mettre en
place cette fonctionnalité.

Le VPS peut continuer à héberger :

-   le frontend React ;
-   l'API ASP.NET Core 8 ;
-   la base de données MySQL.

Le stockage hors ligne est installé sur chaque périphérique client. Il
ne se trouve pas dans MySQL et ne remplace pas la base centrale.

Si le VPS devient inaccessible, les clients déjà initialisés peuvent
continuer à travailler sur leurs données locales, dans les limites des
fonctionnalités prévues.

------------------------------------------------------------------------

## 4. Technologies proposées

Les technologies ci-dessous constituent une proposition adaptée à la
stack existante. Le choix définitif du stockage mobile doit être validé
séparément de celui du navigateur.

  -----------------------------------------------------------------------
  Élément                 Technologie proposée    Responsabilité
  ----------------------- ----------------------- -----------------------
  Frontend web            React                   Interface utilisateur

  Application web         PWA                     Chargement et
  installable                                     ressources accessibles
                                                  hors ligne

  Cache web               Service Worker          Mise en cache des
                                                  fichiers statiques

  Base locale web         IndexedDB               Conservation des
                                                  données métier

  Accès IndexedDB         Dexie.js                Simplification des
                                                  lectures et écritures
                                                  locales

  Application mobile      React Native            Interface mobile
                                                  existante

  Stockage mobile         SQLite ou solution      Conservation des
                          locale compatible       données sur mobile

  Backend                 ASP.NET Core 8          API métier et
                                                  synchronisation

  Base centrale           MySQL                   Référentiel central des
                                                  données

  Communication           API REST sur HTTPS      Échange entre clients
                                                  et serveur
  -----------------------------------------------------------------------

### 4.1. PWA et Service Worker

Pour le frontend web, la PWA permet de rendre l'application installable
et de charger ses ressources principales sans connexion.

Le Service Worker peut mettre en cache :

-   les fichiers HTML, JavaScript et CSS ;
-   les icônes et images nécessaires ;
-   les polices et autres ressources statiques ;
-   la page ou l'écran de secours hors ligne.

Le Service Worker ne remplace pas une base de données métier. Il ne
suffit donc pas à conserver les emplois du temps ou les opérations CRUD.

### 4.2. IndexedDB et Dexie.js

IndexedDB est une base de données intégrée aux navigateurs modernes.
Elle permet de stocker localement des données structurées.

Dexie.js fournit une API plus simple pour manipuler IndexedDB depuis
React.

Exemples de données locales :

-   emplois du temps ;
-   enseignants ;
-   salles ;
-   matières ;
-   filières, départements et niveaux ;
-   opérations en attente de synchronisation.

### 4.3. Stockage mobile

L'application React Native ne doit pas dépendre d'IndexedDB, qui est
destiné aux navigateurs.

Pour le mobile, une base SQLite ou une solution de stockage local
adaptée à React Native peut être utilisée. Le modèle de données et le
protocole de synchronisation peuvent rester communs au web et au mobile,
même si les bibliothèques de stockage sont différentes.

### 4.4. API ASP.NET Core 8

Le backend conserve son rôle central. Il doit notamment exposer des
opérations permettant :

-   de récupérer les données nécessaires au fonctionnement hors ligne ;
-   de recevoir un lot d'opérations locales ;
-   de valider les droits et les données ;
-   de détecter les doublons ;
-   de signaler les conflits ;
-   de renvoyer les modifications distantes depuis la dernière
    synchronisation.

------------------------------------------------------------------------

## 5. Organisation du stockage local

Le stockage local doit être organisé en plusieurs ensembles logiques.

### 5.1. Données métier

Ces tables locales contiennent une copie des données utiles à
l'utilisateur.

Exemple indicatif :

``` text
emplois_temps
enseignants
salles
matieres
filieres
niveaux
departements
```

Les données téléchargées doivent être limitées au périmètre utile : par
exemple, les filières et niveaux gérés par le responsable connecté, ou
les emplois du temps consultés par un enseignant.

### 5.2. File d'attente de synchronisation

Chaque opération réalisée hors ligne doit être enregistrée dans une file
d'attente persistante.

Exemple d'une opération de modification :

``` json
{
  "operationId": "b5eab8c4-2f7b-4c63-a0d5-ff2e6c09c201",
  "entity": "emploi_temps",
  "entityId": 125,
  "action": "UPDATE",
  "payload": {
    "heureDebut": "10:00",
    "heureFin": "12:00"
  },
  "baseVersion": 4,
  "status": "PENDING",
  "createdAt": "2026-11-27T15:00:00Z"
}
```

Champs recommandés :

  Champ           Description
  --------------- ---------------------------------------------
  `operationId`   Identifiant unique de l'opération
  `entity`        Type d'objet métier concerné
  `entityId`      Identifiant de l'objet concerné
  `action`        CREATE, UPDATE ou DELETE
  `payload`       Données nécessaires à l'opération
  `baseVersion`   Version connue au moment de la modification
  `status`        État de synchronisation
  `createdAt`     Date de création de l'opération

États possibles :

-   `PENDING` : opération en attente ;
-   `PROCESSING` : opération en cours d'envoi ;
-   `SYNCED` : opération confirmée par le serveur ;
-   `CONFLICT` : conflit détecté ;
-   `FAILED` : échec nécessitant un traitement ou une nouvelle
    tentative.

La file doit être persistante : un redémarrage du navigateur ou de
l'application ne doit pas effacer les opérations en attente.

### 5.3. Métadonnées de synchronisation

Conserver également :

-   la date de la dernière synchronisation réussie ;
-   le curseur ou la version de la dernière mise à jour reçue ;
-   le nombre d'opérations en attente ;
-   la dernière erreur rencontrée ;
-   l'identifiant du compte ou du contexte utilisateur auquel les
    données locales appartiennent.

------------------------------------------------------------------------

## 6. Scénario détaillé : modification d'un emploi du temps hors ligne

Prenons le cas d'un responsable pédagogique qui souhaite déplacer un
cours.

### Étape 1 --- Préparation en ligne

Le responsable se connecte à SchedConnect.

L'application récupère les emplois du temps et les informations
nécessaires depuis l'API, puis les enregistre dans la base locale.

### Étape 2 --- Perte de connexion

La connexion Internet est interrompue.

L'application détecte que le serveur n'est plus accessible. Elle
continue à afficher les données locales et indique clairement le mode
hors ligne.

### Étape 3 --- Modification locale

Le responsable modifie un cours :

-   matière : Bases de données ;
-   ancien horaire : lundi à 08 h 00 ;
-   nouvel horaire : lundi à 10 h 00.

L'application :

1.  met à jour immédiatement la copie locale ;
2.  crée une opération `UPDATE` dans la file d'attente ;
3.  affiche la modification à l'écran ;
4.  indique que la modification n'est pas encore synchronisée.

### Étape 4 --- Retour de connexion

La connexion Internet revient.

Le moteur de synchronisation sélectionne les opérations `PENDING` et les
envoie à l'API.

### Étape 5 --- Validation serveur

L'API :

1.  authentifie l'utilisateur ;
2.  vérifie son autorisation de modifier cet emploi du temps ;
3.  vérifie que l'opération n'a pas déjà été traitée ;
4.  vérifie la version de l'emploi du temps ;
5.  contrôle les règles métier, par exemple les chevauchements de salles
    ou d'enseignants ;
6.  applique la modification dans une transaction MySQL si elle est
    valide ;
7.  renvoie un résultat explicite au client.

### Étape 6 --- Confirmation

Après confirmation du serveur, le client marque l'opération comme
`SYNCED`, met à jour les métadonnées et récupère les éventuelles
modifications distantes.

Si le serveur refuse la modification ou détecte un conflit, l'opération
doit rester visible et être présentée à l'utilisateur pour résolution.

------------------------------------------------------------------------

## 7. Conception de l'API de synchronisation

Les routes ci-dessous sont des propositions à adapter aux conventions de
l'API existante.

  ---------------------------------------------------------------------------------
  Méthode                 Route indicative                  Rôle
  ----------------------- --------------------------------- -----------------------
  GET                     `/api/sync/bootstrap`             Télécharger les données
                                                            initiales nécessaires

  POST                    `/api/sync/push`                  Envoyer les opérations
                                                            locales en attente

  GET                     `/api/sync/pull?since={cursor}`   Récupérer les
                                                            changements distants
                                                            depuis un curseur

  GET                     `/api/sync/status`                Consulter l'état de
                                                            synchronisation côté
                                                            serveur
  ---------------------------------------------------------------------------------

### 7.1. Envoi des opérations

Exemple de requête :

``` http
POST /api/sync/push
Authorization: Bearer <token>
Content-Type: application/json
```

``` json
{
  "deviceId": "device-123",
  "operations": [
    {
      "operationId": "b5eab8c4-2f7b-4c63-a0d5-ff2e6c09c201",
      "entity": "emploi_temps",
      "entityId": 125,
      "action": "UPDATE",
      "baseVersion": 4,
      "payload": {
        "heureDebut": "10:00",
        "heureFin": "12:00"
      }
    }
  ]
}
```

Exemple de réponse :

``` json
{
  "results": [
    {
      "operationId": "b5eab8c4-2f7b-4c63-a0d5-ff2e6c09c201",
      "status": "SYNCED",
      "serverVersion": 5
    }
  ],
  "nextCursor": "sync-cursor-456"
}
```

Le client ne doit marquer comme synchronisées que les opérations dont le
résultat confirme explicitement le succès.

### 7.2. Récupération des changements distants

Le client utilise un curseur ou une version de synchronisation pour
demander uniquement les changements survenus depuis sa dernière
synchronisation.

Cela évite de télécharger toute la base de données à chaque reconnexion.

Pour que cette stratégie soit fiable, le backend doit disposer d'un
mécanisme de suivi des changements : journal de synchronisation,
horodatage fiable, versionnement ou autre mécanisme équivalent.

------------------------------------------------------------------------

## 8. Gestion des conflits

La gestion des conflits est indispensable lorsqu'un même emploi du temps
peut être modifié depuis plusieurs appareils.

### 8.1. Exemple de conflit

-   Le responsable A perd sa connexion et modifie un cours hors ligne.
-   Le responsable B reste connecté et modifie ce même cours sur le
    serveur.
-   Le responsable A retrouve Internet et tente de synchroniser sa
    modification.

Les deux modifications reposent sur une version initiale identique, mais
le serveur contient désormais une version plus récente.

### 8.2. Stratégie recommandée

Utiliser un **contrôle optimiste de concurrence**.

Chaque enregistrement métier concerné possède une version ou un jeton de
concurrence.

Lorsqu'un client modifie une donnée, il transmet la version sur laquelle
sa modification est basée (`baseVersion`).

Le serveur compare cette valeur à la version actuelle :

-   si les versions correspondent, la modification peut être appliquée ;
-   si elles diffèrent, le serveur signale un conflit ;
-   l'application présente les informations nécessaires à l'utilisateur
    pour choisir ou corriger la modification.

Il ne faut pas appliquer aveuglément la règle « dernière modification
reçue gagnante », car une opération hors ligne peut arriver après une
modification plus récente et écraser des données importantes.

### 8.3. Contrôles métier

Même en l'absence de conflit de version, le serveur doit contrôler les
règles métier :

-   un enseignant ne doit pas être affecté à deux cours simultanés ;
-   une salle ne doit pas être réservée à deux cours simultanés ;
-   les horaires doivent être valides ;
-   l'utilisateur doit avoir le droit de modifier le planning concerné.

Le serveur reste l'autorité finale pour valider les données partagées.

------------------------------------------------------------------------

## 9. Déclenchement de la synchronisation

La synchronisation ne doit pas dépendre d'un seul mécanisme.

Elle doit être déclenchée dans plusieurs situations :

1.  lorsque l'application démarre et qu'une connexion est disponible ;
2.  lorsque le navigateur ou le système signale le retour du réseau ;
3.  lorsque l'utilisateur revient sur l'application ;
4.  lorsqu'une opération est ajoutée à la file alors que le réseau est
    disponible ;
5.  périodiquement lorsque l'application est active, si cela est
    pertinent.

Pour le web, les événements `online` et `offline` du navigateur peuvent
aider à détecter un changement d'état réseau. Ils ne garantissent
toutefois pas que l'API est réellement accessible : une requête de
vérification vers le serveur peut être nécessaire.

La Background Sync API peut être utilisée dans les navigateurs
compatibles, mais elle ne doit pas être l'unique solution. Sa
disponibilité et son comportement varient selon les navigateurs.

Pour React Native, prévoir un mécanisme adapté à la plateforme, avec
détection de connectivité et reprise de synchronisation lorsque
l'application est active. L'exécution en arrière-plan dépend des
restrictions d'Android et d'iOS.

### Pseudo-code indicatif

``` javascript
async function synchronizePendingOperations() {
  if (!(await isApiReachable())) {
    return;
  }

  const pendingOperations = await localDatabase.getPendingOperations();

  for (const operation of pendingOperations) {
    try {
      const result = await syncApi.push(operation);

      if (result.status === "SYNCED") {
        await localDatabase.markAsSynced(
          operation.operationId,
          result.serverVersion
        );
      } else if (result.status === "CONFLICT") {
        await localDatabase.markAsConflict(operation.operationId, result);
      }
    } catch (error) {
      // Conserver l'opération pour une nouvelle tentative.
      await localDatabase.recordSyncError(operation.operationId, error);
      break;
    }
  }

  await pullRemoteChanges();
}
```

Ce code illustre le principe. En production, il faudra notamment gérer
les lots d'opérations, les reprises avec temporisation, les réponses
partielles, l'expiration de session et les erreurs réseau.

------------------------------------------------------------------------

## 10. Interface utilisateur et retour d'information

L'utilisateur doit toujours savoir si les données affichées sont
synchronisées ou non.

États d'interface recommandés :

  -----------------------------------------------------------------------
  État                                Message possible
  ----------------------------------- -----------------------------------
  En ligne et synchronisé             « Toutes les données sont
                                      synchronisées »

  Hors ligne                          « Mode hors ligne --- vos
                                      modifications sont enregistrées sur
                                      cet appareil »

  En attente                          « 3 modifications en attente de
                                      synchronisation »

  Synchronisation en cours            « Synchronisation en cours... »

  Conflit                             « Certaines modifications
                                      nécessitent votre intervention »

  Erreur                              « Synchronisation impossible ---
                                      nouvelle tentative prévue »
  -----------------------------------------------------------------------

Prévoir également un indicateur accessible depuis l'interface
principale, ainsi qu'un écran ou panneau présentant :

-   la dernière synchronisation réussie ;
-   le nombre d'opérations en attente ;
-   les opérations en erreur ;
-   les conflits à résoudre ;
-   une action permettant de relancer manuellement la synchronisation.

------------------------------------------------------------------------

## 11. Sécurité et fiabilité

Le mode hors ligne introduit des données métier sur les appareils
clients. Des précautions supplémentaires sont donc nécessaires.

### 11.1. Authentification et autorisations

-   L'utilisateur doit s'être authentifié avant de préparer son espace
    hors ligne.
-   Les données locales doivent être associées au compte et au contexte
    de l'utilisateur.
-   Le backend doit revérifier les autorisations à chaque
    synchronisation.
-   Une opération hors ligne ne doit jamais être considérée comme
    autorisée uniquement parce que l'interface l'a permise.
-   Prévoir une politique claire lorsque le jeton d'authentification
    expire hors ligne.

### 11.2. Protection des données locales

-   Ne pas stocker les mots de passe dans la base locale.
-   Limiter les données téléchargées au strict nécessaire.
-   Protéger les données sensibles selon les capacités de la plateforme.
-   Prévoir une déconnexion qui traite correctement les données locales
    et les opérations encore en attente.
-   Sur mobile, envisager le chiffrement du stockage local si la
    sensibilité des données le justifie.

### 11.3. Fiabilité de la synchronisation

-   Donner un identifiant unique à chaque opération.
-   Rendre les traitements idempotents : recevoir deux fois la même
    opération ne doit pas l'appliquer deux fois.
-   Conserver les opérations non confirmées.
-   Utiliser des transactions côté serveur.
-   Prévoir des tentatives avec temporisation progressive.
-   Journaliser les erreurs sans exposer de données sensibles.
-   Gérer les suppressions avec des marqueurs de suppression ou une
    stratégie équivalente afin qu'elles soient propagées aux autres
    appareils.

### 11.4. Limites du stockage local

Le stockage du navigateur ou du mobile peut être effacé par
l'utilisateur, par le système ou par manque d'espace. Le stockage local
ne constitue donc pas une sauvegarde durable. Les utilisateurs doivent
être avertis que les opérations non synchronisées sont encore présentes
uniquement sur leur appareil.

------------------------------------------------------------------------

## 12. Périmètre fonctionnel à définir

Avant le développement, il faudra déterminer précisément les
fonctionnalités autorisées hors ligne.

Une première version peut se concentrer sur la gestion des emplois du
temps :

-   consulter les emplois du temps déjà téléchargés ;
-   créer un emploi du temps ;
-   modifier un emploi du temps ;
-   supprimer un emploi du temps ;
-   enregistrer les opérations localement ;
-   synchroniser automatiquement les opérations ;
-   afficher les erreurs et les conflits.

Les référentiels nécessaires (enseignants, salles, matières, filières,
niveaux) doivent être disponibles localement pour permettre les
contrôles et la saisie hors ligne.

Les fonctionnalités qui nécessitent obligatoirement une information
serveur en temps réel devront rester indisponibles ou proposer un mode
dégradé hors ligne.

Le périmètre de l'application mobile doit être défini séparément :
consultation des emplois du temps, opérations autorisées aux enseignants
et éventuelles modifications.

------------------------------------------------------------------------

## 13. Plan de réalisation proposé

Le développement peut être organisé en phases progressives.

  -----------------------------------------------------------------------
  Phase                   Travaux                 Résultat attendu
  ----------------------- ----------------------- -----------------------
  1\. Analyse             Identifier les entités, Périmètre hors ligne
                          opérations et écrans    défini
                          concernés               

  2\. PWA web             Configurer le manifeste Ressources web
                          et le Service Worker    accessibles hors ligne

  3\. Stockage local      Intégrer IndexedDB et   Données métier
                          Dexie.js                conservées localement

  4\. Couche de données   Centraliser les         Interface indépendante
                          lectures et écritures   de la disponibilité
                          locales/distantes       réseau

  5\. File d'attente      Enregistrer les         Opérations persistantes
                          créations,              
                          modifications et        
                          suppressions            

  6\. API de              Développer les routes   Échanges client-serveur
  synchronisation         push, pull et bootstrap structurés

  7\. Moteur de           Détecter la reconnexion Synchronisation
  synchronisation         et traiter les          automatique
                          opérations              

  8\. Conflits            Ajouter le              Prévention des
                          versionnement et les    écrasements de données
                          contrôles métier        

  9\. Interface           Ajouter les indicateurs État de synchronisation
                          et l'écran de suivi     compréhensible

  10\. Mobile             Ajouter le stockage     Fonctionnement hors
                          local et le moteur      ligne mobile
                          adapté à React Native   

  11\. Tests              Simuler les coupures,   Fonctionnalité vérifiée
                          erreurs, doublons et    
                          conflits                
  -----------------------------------------------------------------------

Il est recommandé de commencer par le frontend web React, puis de
réutiliser le protocole de synchronisation pour l'application mobile.

------------------------------------------------------------------------

## 14. Stratégie de test et critères d'acceptation

La fonctionnalité ne sera considérée comme opérationnelle que si les
scénarios suivants sont validés.

  -----------------------------------------------------------------------
  Test                    Action                  Résultat attendu
  ----------------------- ----------------------- -----------------------
  T01                     Ouvrir SchedConnect en  Les données sont
                          ligne                   récupérées et mises en
                                                  cache

  T02                     Couper Internet après   L'application reste
                          le chargement           accessible

  T03                     Consulter un emploi du  Les données locales
                          temps téléchargé        s'affichent

  T04                     Modifier un cours hors  La modification est
                          ligne                   visible et enregistrée
                                                  localement

  T05                     Fermer puis rouvrir     Les données et
                          l'application hors      opérations en attente
                          ligne                   sont conservées

  T06                     Rétablir Internet       La synchronisation
                                                  démarre automatiquement

  T07                     Vérifier MySQL après    La modification
                          synchronisation         confirmée est présente
                                                  sur le serveur

  T08                     Renvoyer la même        Aucun doublon n'est
                          opération               créé

  T09                     Modifier le même cours  Le conflit est détecté
                          sur deux appareils      et signalé

  T10                     Interrompre le réseau   L'opération non
                          pendant un envoi        confirmée reste en
                                                  attente

  T11                     Utiliser un compte sans Le serveur refuse
                          autorisation            l'opération

  T12                     Synchroniser plusieurs  Les résultats de chaque
                          opérations              opération sont
                                                  correctement traités
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 15. Points d'attention et décisions d'architecture

### 15.1. Le serveur unique n'est pas un obstacle

Le fait que le frontend, l'API et MySQL soient hébergés sur un même VPS
ne bloque pas la mise en place du mode hors ligne.

Le point essentiel est de ne pas rendre le fonctionnement de l'interface
dépendant d'un appel serveur pour chaque lecture ou écriture. Les
opérations doivent passer par une couche d'accès aux données capable de
travailler avec le stockage local.

### 15.2. Web et mobile ont des stockages différents

Le frontend web et React Native peuvent partager les règles métier et le
format des opérations de synchronisation, mais ils doivent utiliser des
solutions de stockage local adaptées à chaque plateforme.

### 15.3. La synchronisation doit être conçue côté client et côté serveur

Il ne suffit pas d'ajouter IndexedDB au frontend. Il faut aussi
développer le protocole de synchronisation dans l'API, gérer les
versions, les doublons, les erreurs et les conflits.

### 15.4. Ne pas confondre absence de réseau et indisponibilité de l'API

Le navigateur peut indiquer qu'il est en ligne alors que le VPS ou l'API
est inaccessible. Le client doit donc vérifier l'accessibilité réelle de
l'API avant d'envoyer les opérations.

------------------------------------------------------------------------

## 16. Conclusion

La mise en place d'une architecture Offline-First est techniquement
réalisable pour SchedConnect sans abandonner l'architecture actuelle
basée sur React, React Native, ASP.NET Core 8 et MySQL.

Le VPS continuera à héberger le frontend, l'API et la base de données
centrale. Chaque appareil disposera d'un stockage local permettant de
consulter les données préalablement téléchargées et de conserver les
opérations réalisées hors ligne.

Lors du retour de la connexion, un moteur de synchronisation transmettra
les opérations à l'API. Le backend vérifiera les autorisations, la
cohérence des données et les conflits avant de les enregistrer dans
MySQL.

**Principe directeur :** l'utilisateur peut continuer à travailler
localement, mais le serveur reste l'autorité centrale pour valider et
partager les données.

Cette évolution doit être développée progressivement, en commençant par
un périmètre limité de gestion des emplois du temps, puis en étendant le
mécanisme aux autres fonctionnalités et à l'application mobile.
