# ☁️ CloudOps Manager - Infrastructure AWS

Architecture cible sur AWS pour **CloudOps Manager** (Next.js + NestJS + PostgreSQL), pensée pour la **sécurité**, la **scalabilité** et la **haute disponibilité (HA)**.

Schéma : `docs/cloudops-infra-complete.png`

---

## Sommaire

- [Vue d'ensemble](#1-vue-densemble)
- [Schéma simplifié](#2-schéma-simplifié)
- [Flux de trafic](#3-flux-de-trafic)
- [Réseau](#4-réseau)
- [Choix des services et justifications](#5-choix-des-services-et-justifications)
- [Sécurité](#6-sécurité)
- [Scalabilité](#7-scalabilité)
- [Haute disponibilité](#8-haute-disponibilité)
- [Observabilité et alertes](#9-observabilité-et-alertes)
- [CI/CD](#10-cicd)
- [Prérequis côté application](#11-prérequis-côté-application)
- [Coûts](#12-coûts)
- [Questions et réponses](#13-questions-et-réponses)
- [Limites et améliorations](#14-limites-et-améliorations)

---

## 1. Vue d'ensemble

| Élément | Choix |
|---|---|
| Région | `us-east-1` |
| Zones de disponibilité | 2 (A et B) |
| Réseau | 1 VPC `10.0.0.0/16`, 6 subnets |
| Entrée | Route 53 → Internet Gateway → WAF + ALB (HTTPS) |
| Calcul | EC2 (Docker : Next.js + NestJS) dans un Auto Scaling Group |
| Base de données | RDS PostgreSQL 16 Multi-AZ |
| Stockage | S3 privé via VPC Endpoint |
| Secrets | Secrets Manager |
| Images | ECR |
| Observabilité | CloudWatch + SNS, audit avec CloudTrail |

**Acteurs** : Admin, DevOps, Viewer (même chemin réseau ; les droits sont gérés par NestJS via JWT + RBAC).

---

## 2. Schéma simplifié

```mermaid
flowchart TB
    U["Admin / DevOps / Viewer"]
    R53["Route 53 (DNS)"]
    subgraph VPC["VPC 10.0.0.0/16"]
        IGW["Internet Gateway"]
        subgraph PUB["Subnets publics (A + B)"]
            ALB["ALB + WAF<br/>HTTPS 443"]
            NAT["NAT Gateway (1 par AZ)"]
        end
        subgraph APP["Subnets privés APP (A + B)"]
            ASG["Auto Scaling Group<br/>EC2: Next.js + NestJS"]
        end
        subgraph DB["Subnets privés DB (A + B)"]
            P[("RDS Primary")]
            S[("RDS Standby")]
        end
        VPCE["VPC Endpoint S3"]
    end
    S3[("S3")]
    ECR["ECR"]
    SM["Secrets Manager"]
    CW["CloudWatch"]
    SNS["SNS"]

    U -.1. DNS.-> R53
    U -->|2. HTTPS| IGW --> ALB --> ASG
    ASG -->|5432| P
    P -.réplication synchrone.-> S
    ASG --> VPCE --> S3
    ASG -.sortant.-> NAT --> IGW
    ECR -.pull images.-> ASG
    SM -.secrets.-> ASG
    ASG -.logs.-> CW --> SNS -.e-mail.-> U
```

---

## 3. Flux de trafic

1. L'utilisateur tape `cloudops.example.com`. **Route 53** répond avec l'adresse de l'ALB (le trafic applicatif ne passe **pas** par Route 53).
2. Requête HTTPS 443 → **Internet Gateway** → **ALB**, filtrée par **WAF**.
3. L'ALB route : `/api/*` → NestJS (3001), `/*` → Next.js (3000).
4. NestJS lit et écrit dans **RDS** (port 5432) ; fichiers et exports vers **S3** via le VPC Endpoint.
5. Sortie Internet des EC2 (mises à jour, APIs externes) : **NAT Gateway** → IGW.
6. Logs et métriques → **CloudWatch** ; alarme → **SNS** → e-mail à Admin et DevOps.

---

## 4. Réseau

| Subnet | CIDR | AZ | Contenu | Accès Internet |
|---|---|---|---|---|
| Public | 10.0.101.0/24 | A | ALB, NAT A | Oui (IGW) |
| Public | 10.0.102.0/24 | B | ALB, NAT B | Oui (IGW) |
| Privé APP | 10.0.1.0/24 | A | EC2 | Sortant via NAT |
| Privé APP | 10.0.2.0/24 | B | EC2 | Sortant via NAT |
| Privé DB | 10.0.11.0/24 | A | RDS Primary | Non |
| Privé DB | 10.0.12.0/24 | B | RDS Standby | Non |

**Pourquoi 6 subnets ?** 3 couches (public / app / données) × 2 AZ. Chaque couche a sa propre route table : les subnets DB n'ont **aucune route** vers le NAT ni l'IGW. L'ALB exige au moins 2 subnets publics dans 2 AZ, et RDS un groupe de subnets sur au moins 2 AZ.

**Security Groups (chaînés)**

| SG | Entrée autorisée |
|---|---|
| `sg-alb` | 443 depuis Internet |
| `sg-app` | 3000 et 3001 **depuis `sg-alb` uniquement** |
| `sg-db` | 5432 **depuis `sg-app` uniquement** |

Aucun port 22 ouvert : l'accès aux serveurs passe par **SSM Session Manager**.

---

## 5. Choix des services et justifications

### Route 53 (DNS)
- **Rôle** : traduit le nom de domaine en adresse de l'ALB, avec health checks possibles.
- **Pourquoi** : intégration native avec l'ALB (enregistrement *alias*, gratuit), et avec ACM pour la validation du certificat.
- **Alternative** : DNS externe (OVH, Cloudflare). Possible, mais sans alias natif.

### Internet Gateway
- **Rôle** : porte d'entrée/sortie du VPC pour les subnets publics. Gratuite, redondante par conception.

### AWS WAF
- **Rôle** : filtre les requêtes HTTP avant l'ALB (règles gérées OWASP, injection SQL, XSS, rate limiting).
- **Pourquoi** : le cahier des charges exige validation des entrées et limitation des tentatives de login (NFR-3). Le WAF ajoute une couche **avant** le code.
- **Alternative** : Cloudflare devant l'ALB. Ne remplace pas la validation côté NestJS.

### Application Load Balancer (ALB)
- **Rôle** : répartit le trafic entre les instances saines, termine le HTTPS (certificat ACM), fait du routage par chemin.
- **Pourquoi ALB et pas NLB** : on a du HTTP/HTTPS avec routage par chemin (`/api/*`, `/*`) et intégration WAF. Le NLB travaille en couche 4.
- **Pourquoi pas un EC2 avec Nginx** : point de défaillance unique, à gérer soi-même.

### EC2 + Auto Scaling Group (ASG)
- **Rôle** : exécute les conteneurs Docker (Next.js :3000, NestJS :3001). L'ASG maintient entre **2 et 6** instances, réparties sur les 2 AZ, et réagit au CPU (cible 60 %).
- **Pourquoi EC2 + Docker** : le projet est déjà conteneurisé avec Docker Compose (FR-DP2). C'est le chemin le plus direct, sans réécriture.
- **Alternatives** :
  - **ECS Fargate** : plus simple à exploiter (pas de serveurs), plus cher à charge constante. C'est la meilleure évolution.
  - **EKS** : surdimensionné pour 2 conteneurs.
  - **Elastic Beanstalk** : plus rapide à lancer, moins de contrôle.

### RDS PostgreSQL 16, Multi-AZ
- **Rôle** : base relationnelle managée (sauvegardes, patchs, failover).
- **Pourquoi RDS et pas PostgreSQL dans un conteneur** : le modèle de données est relationnel (11 entités avec clés étrangères). Une base dans un conteneur sur EC2 perd ses données quand l'instance est remplacée par l'ASG.
- **Multi-AZ** : un **standby** synchrone dans l'autre AZ, bascule automatique, sans perte de données. Le standby **n'est pas utilisable en lecture** : il sert uniquement à la HA.
- **Chiffrement** : KMS au repos, TLS en transit.
- **Alternative** : Aurora PostgreSQL (réplicas en lecture, meilleur failover, plus cher).

### S3 + VPC Endpoint (Gateway)
- **Rôle** : stockage d'objets (exports, fichiers) privé et chiffré.
- **Pourquoi l'Endpoint** : le trafic EC2 → S3 reste **dans le réseau AWS**, sans passer par le NAT. C'est plus sécurisé, et ça évite les frais de traitement du NAT. Le Gateway Endpoint S3 est **gratuit**.

### NAT Gateway (1 par AZ)
- **Rôle** : permet aux EC2 privées de **sortir** vers Internet sans être joignables depuis l'extérieur.
- **Pourquoi un par AZ** : si l'AZ A tombe, les EC2 de l'AZ B gardent leur sortie.

### Amazon ECR
- **Rôle** : registre privé d'images Docker. GitHub Actions y pousse les images, les EC2 les téléchargent.
- **Pourquoi** : images privées, intégrées à IAM (pas de mot de passe à gérer), scan de vulnérabilités possible. Docker Hub impose des limites de pull et des identifiants.

### Secrets Manager
- **Rôle** : stocke `JWT_SECRET`, mot de passe PostgreSQL, avec chiffrement et rotation possible.
- **Pourquoi** : le cahier des charges interdit les secrets dans Git ou les images (NFR-4). Les instances les lisent au démarrage via leur rôle IAM.


### CloudWatch
- **Rôle** : centralise logs et métriques (CPU, 5xx de l'ALB, connexions RDS) et déclenche des alarmes.
- **Pourquoi** : les logs sur l'EC2 disparaissent quand l'ASG supprime l'instance. La métrique CPU alimente aussi la politique de scaling. Exigence NFR-15 (logs structurés).

### SNS
- **Rôle** : envoie les notifications des alarmes CloudWatch par e-mail à **Admin et DevOps**.
- **Pourquoi** : sans lui, l'alarme se déclenche mais personne n'est prévenu.

### CloudTrail
- **Rôle** : journalise **qui a fait quoi sur le compte AWS** (suppression de base, modification d'un Security Group).
- **À ne pas confondre** avec la table `AuditLog` de l'application, qui trace les actions des utilisateurs **dans** CloudOps Manager.

### IAM, KMS, ACM, SSM (services transverses, non dessinés)
- **IAM** : un rôle par instance (lire ECR, Secrets Manager, S3, écrire CloudWatch), principe du moindre privilège. GitHub Actions s'authentifie par OIDC, sans clé longue durée.
- **KMS** : chiffrement RDS, S3, secrets.
- **ACM** : certificat HTTPS gratuit, renouvelé automatiquement.
- **SSM Session Manager** : accès aux serveurs sans SSH ni bastion.

---

## 6. Sécurité

| Couche | Mesure |
|---|---|
| Périmètre | WAF (OWASP, rate limit), HTTPS only |
| Réseau | EC2 et RDS en subnets privés, Security Groups chaînés, DB sans route Internet |
| Accès admin | SSM Session Manager, port 22 fermé |
| Données | Chiffrement KMS (RDS, S3), TLS, S3 sans accès public |
| Secrets | Secrets Manager, jamais dans le code ni les images |
| Identités | Rôles IAM par instance, OIDC pour la CI |
| Application | JWT + RBAC (Admin/DevOps/Viewer), DTO validation, Helmet, CORS restreint |
| Audit | CloudTrail (AWS) + AuditLog (application) |

---

## 7. Scalabilité

- **Backend stateless** (JWT, pas de session serveur) : on peut dupliquer les instances derrière l'ALB (NFR-7).
- **ASG** : 2 à 6 instances, politique de suivi de cible CPU 60 %.
- **Base de données** : montée en gamme verticale d'abord ; lecture en réplica ou Aurora si besoin.
- **Index** `(serverId, timestamp)` sur `Metric` (NFR-6), purge ou partitionnement par date pour contenir la croissance.

---

## 8. Haute disponibilité

| Composant | Mécanisme |
|---|---|
| ALB | Multi-AZ par conception, health checks |
| EC2 | ASG sur 2 AZ, remplacement automatique d'une instance défaillante |
| NAT | 1 par AZ |
| RDS | Multi-AZ, failover automatique (en général 1 à 2 minutes) |
| Déploiement | Instance refresh progressif, sans coupure |

**Panne d'une AZ** : l'ALB cesse d'envoyer du trafic à l'AZ A, l'ASG recrée de la capacité dans l'AZ B, RDS bascule sur le standby. Prévoir une capacité suffisante pour qu'**une seule AZ** encaisse toute la charge.

---

## 9. Observabilité et alertes

- **Logs** NestJS/Next.js en JSON → CloudWatch Logs, endpoint `/api/health` pour les health checks.
- **Alarmes** suggérées : 5xx ALB, hôtes non sains, CPU ASG, stockage libre et connexions RDS.
- **SNS** : e-mail à Admin et DevOps.
- **Deux niveaux d'alertes** : CloudWatch/SNS surveille **l'infrastructure de la plateforme** ; NestJS surveille **les serveurs supervisés** par les utilisateurs (FR-AL6).

---

## 10. CI/CD

```
GitHub (PR) → GitHub Actions : lint + tests → build images → push ECR
            → Instance refresh de l'ASG (nouvelle version)
```

Authentification AWS par **OIDC**. Les migrations de base (`prisma migrate deploy`) s'exécutent comme une étape dédiée, pas au démarrage de chaque instance.

---

## 11. Prérequis côté application

Constats faits sur le dépôt, à régler avant de déployer :

| # | Sujet | Action |
|---|---|---|
| 1 | Scheduler `@nestjs/schedule` interne | Avec 2 instances ou plus, les jobs s'exécutent en double. Utiliser un verrou `pg_try_advisory_lock` ou un worker séparé |
| 2 | Authentification simulée dans le frontend (`localStorage`, mot de passe quelconque) | Implémenter JWT, guards et bcrypt/argon2 dans NestJS avant toute exposition |
| 3 | `docker-compose.yml` vide, aucun Dockerfile | Écrire des Dockerfiles multi-stage, utilisateur non-root |
| 4 | Routage ALB | `app.setGlobalPrefix('api')`, endpoint `/api/health` |
| 5 | Swagger exposé | Le désactiver en production |
| 6 | Table `Metric` | Politique de rétention ou partitionnement |
| 7 | Clés d'observabilité (`OBSERVE_APP_KEY`) en dur par défaut | Les passer par Secrets Manager ou les retirer |

---

## 12. Coûts

Les postes les plus coûteux, **facturés même sans trafic** : NAT Gateways (×2), ALB, RDS Multi-AZ, instances EC2 (×2 minimum). Les prix évoluent : à vérifier avec l'**AWS Pricing Calculator** avant de déployer.


| Poste | Production 
|---|---
| NAT | 1 par AZ 
| RDS | Multi-AZ 
| ASG | min 2 
| Secrets | Secrets Manager 
| WAF, CloudTrail | Oui 

---

## 13. Questions et réponses

**1. Pourquoi des subnets privés pour l'application ?**
Pour qu'aucune instance ne soit joignable directement depuis Internet. Seul l'ALB l'est. Les EC2 n'ont pas d'IP publique et sortent via le NAT.

**2. Pourquoi séparer les subnets APP et DB ?**
Routage différent (les DB n'ont aucune route Internet), possibilité d'ajouter des NACL, et modèle 3-tier standard. Techniquement, un seul subnet privé par AZ marcherait, avec isolation par Security Groups seulement.

**3. Différence entre Security Group et NACL ?**
Le SG est *stateful*, attaché à la ressource, et n'autorise que (pas de règle deny). La NACL est *stateless*, attachée au subnet, avec des règles allow et deny numérotées.

**4. Pourquoi 2 NAT Gateways ?**
Un NAT est lié à une AZ. Avec un seul, la panne de cette AZ coupe la sortie Internet des instances de l'autre AZ.

**5. Que se passe-t-il si une AZ tombe ?**
L'ALB retire les cibles de l'AZ en panne, l'ASG crée des instances dans l'AZ restante, RDS bascule sur le standby. Il faut dimensionner pour qu'une AZ porte toute la charge.

**6. Multi-AZ et réplica de lecture RDS : quelle différence ?**
Multi-AZ = **HA** (standby synchrone, bascule automatique, non lisible). Réplica = **performance en lecture** (asynchrone, promotion manuelle). Ce sont deux besoins différents.

**7. Comment l'application est-elle scalable horizontalement ?**
Le backend est stateless : l'état est dans le JWT et dans PostgreSQL. N'importe quelle instance peut traiter n'importe quelle requête. Le point de vigilance est le scheduler interne, à protéger par un verrou.

**8. Pourquoi un VPC Endpoint pour S3 ?**
Trafic privé sur le réseau AWS, pas de sortie par le NAT (donc moins de frais et plus de sécurité), et on peut restreindre le bucket à cet endpoint.

**9. Comment gérez-vous les secrets ?**
Dans Secrets Manager, lus au démarrage via un rôle IAM. Rien dans Git, ni dans les images, ni dans les variables en clair du schéma d'infrastructure.

**10. Pourquoi pas SSH ?**
Un port 22 ouvert est une surface d'attaque, et les clés sont difficiles à gérer. SSM Session Manager utilise IAM, journalise les sessions et n'ouvre aucun port.

**11. Comment déployez-vous sans interruption ?**
Instance refresh de l'ASG avec un minimum d'instances saines : de nouvelles instances démarrent avec la nouvelle image, l'ALB attend leurs health checks avant de leur envoyer du trafic, puis les anciennes sont retirées.

**12. Pourquoi EC2 et pas ECS Fargate ou Kubernetes ?**
Le projet est conteneurisé avec Compose, EC2 est le chemin le plus court. Fargate serait la prochaine étape (moins d'administration). EKS est disproportionné pour deux conteneurs.

**13. Que se passe-t-il avec le scheduler quand l'ASG a 3 instances ?**
Sans protection, 3 exécutions simultanées : métriques et alertes en double. Solution : verrou consultatif PostgreSQL pour qu'une seule instance exécute les jobs, ou un conteneur « worker » séparé en un seul exemplaire.

**14. Quelle différence entre CloudWatch, CloudTrail et SNS ?**
CloudWatch : *ça marche ?* (métriques, logs, alarmes). CloudTrail : *qui a fait quoi sur AWS ?* SNS : *préviens-moi*.

**15. Comment sécuriser l'accès à la base ?**
Subnet sans Internet, `sg-db` ouvert au seul `sg-app` sur 5432, chiffrement KMS, TLS, mot de passe dans Secrets Manager, sauvegardes automatiques.

**16. Comment réduire les coûts ?**
Un seul NAT hors production, RDS Single-AZ, Savings Plans ou instances réservées en prod, Parameter Store au lieu de Secrets Manager, extinction des environnements de test.

**17. Quel est le point faible de cette architecture ?**
Une seule région : pas de reprise après sinistre régional. Amélioration : sauvegardes RDS copiées dans une autre région, ou réplica inter-région.

**18. Pourquoi l'application respecte-t-elle déjà ce modèle ?**
Parce que le cahier des charges prévoyait un backend stateless (NFR-7), la configuration par variables d'environnement, un `/health` et une portabilité sans dépendance à un fournisseur.

---

## 14. Limites et améliorations

- Pas de reprise après sinistre multi-région.
- Évolution vers **ECS Fargate** pour supprimer la gestion des instances.
- **CloudFront** devant l'ALB pour le cache des assets Next.js.
- **Aurora PostgreSQL** si la lecture devient un goulot.
- Infrastructure as Code (**Terraform**) pour rendre le schéma reproductible.
- **GuardDuty** et **AWS Config** pour la détection de menaces et la conformité.
- Sauvegardes AWS Backup avec rétention définie.