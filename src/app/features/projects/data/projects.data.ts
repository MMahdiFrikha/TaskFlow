import { Project } from '../models/project.model';

export const PROJECTS: Project[] = [
  {
    id: 1,
    name: 'Refonte du site web',
    description: 'Nouvelle identité visuelle et nouvelle navigation.',
    status: 'En cours',
    startDate: '2026-09-01',
    budget: 15000,
    tasks: [
      {
        id: 1,
        title: 'Maquettes de l’accueil',
        priority: 'Haute',
        status: 'Terminé',
        assigneeId: 1,
        dueDate: '2026-09-10',
        description: 'Créer les maquettes haute fidélité de la page d’accueil pour validation par le client avant l’intégration.'
      },
      {
        id: 2,
        title: 'Intégration du header',
        priority: 'Moyenne',
        status: 'Terminé',
        assigneeId: 1,
        dueDate: '2026-09-20'
      },
      {
        id: 3,
        title: 'Formulaire de contact',
        priority: 'Moyenne',
        status: 'En cours',
        assigneeId: 1,
        dueDate: '2026-10-02',
        description: 'Développer le formulaire de contact avec validation des champs et envoi de la demande vers l’équipe support.'
      },
      {
        id: 4,
        title: 'Optimisation des images',
        priority: 'Basse',
        status: 'En attente',
        assigneeId: 1,
        dueDate: '2026-10-30'
      },
      {
        id: 5,
        title: 'Tests responsive',
        priority: 'Haute',
        status: 'En attente',
        assigneeId: 3,
        dueDate: '2026-11-15',
        description: 'Tester l’affichage sur mobile et tablette.'
      }
    ]
  },
  {
    id: 2,
    name: 'Application mobile',
    description: 'Version mobile de TaskFlow.',
    status: 'En attente',
    startDate: '2026-08-15',
    budget: 24500,
    tasks: [
      {
        id: 6,
        title: 'Choix de la stack',
        priority: 'Haute',
        status: 'Terminé',
        assigneeId: 1,
        dueDate: '2026-09-15'
      },
      {
        id: 7,
        title: 'Authentification',
        priority: 'Haute',
        status: 'En cours',
        assigneeId: 2,
        dueDate: '2026-10-25',
        description: 'Mettre en place l’authentification des utilisateurs sur l’application mobile avec gestion de la session.'
      },
      {
        id: 8,
        title: 'Écran de profil',
        priority: 'Moyenne',
        status: 'En attente',
        assigneeId: 1,
        dueDate: '2026-10-01'
      },
      {
        id: 9,
        title: 'Notifications push',
        priority: 'Basse',
        status: 'En attente'
      }
    ]
  },
  {
    id: 3,
    name: 'Migration base de données',
    description: 'Passage vers un nouveau serveur.',
    status: 'En cours',
    startDate: '2026-07-01',
    budget: 8000,
    tasks: [
      {
        id: 10,
        title: 'Audit du schéma',
        priority: 'Haute',
        status: 'Terminé',
        assigneeId: 2,
        dueDate: '2026-09-05'
      },
      {
        id: 11,
        title: 'Script de migration',
        priority: 'Haute',
        status: 'Terminé',
        assigneeId: 2,
        dueDate: '2026-09-25'
      },
      {
        id: 12,
        title: 'Validation des données',
        priority: 'Moyenne',
        status: 'En cours',
        assigneeId: 3,
        dueDate: '2026-10-20',
        description: 'Vérifier la cohérence des données migrées en comparant les volumes et les contenus avec l’ancien serveur.'
      }
    ]
  },
  {
    id: 4,
    name: 'Documentation technique',
    description: 'Guide développeur.',
    status: 'En attente',
    startDate: '2026-12-01',
    budget: 5000,
    tasks: []
  },
  {
    id: 5,
    name: 'Portail Client B2B',
    description: 'Espace dédié au suivi des commandes, factures et tickets support pour les clients professionnels.',
    status: 'En cours',
    startDate: '2026-10-10',
    budget: 32000,
    tasks: [
      {
        id: 13,
        title: 'Tableau de bord commandes',
        priority: 'Haute',
        status: 'Terminé',
        assigneeId: 5,
        dueDate: '2026-11-10',
        description: 'Concevoir la vue principale récapitulant les commandes en cours, livrées et annulées avec filtres rapides.'
      },
      {
        id: 14,
        title: 'Export PDF des factures',
        priority: 'Haute',
        status: 'En cours',
        assigneeId: 5,
        dueDate: '2026-12-04',
        description: 'Générer des factures PDF conformes incluant la TVA tunisienne et le timbre fiscal.'
      },
      {
        id: 15,
        title: 'Système de tickets support',
        priority: 'Moyenne',
        status: 'En cours',
        assigneeId: 6,
        dueDate: '2026-12-12',
        description: 'Permettre aux clients d’ouvrir un ticket et suivre les réponses de l’équipe.'
      },
      {
        id: 16,
        title: 'Tests d’acceptation client',
        priority: 'Moyenne',
        status: 'En attente',
        assigneeId: 8,
        dueDate: '2026-12-20'
      },
      {
        id: 17,
        title: 'Guide d’utilisation portail',
        priority: 'Basse',
        status: 'En attente',
        assigneeId: 7,
        dueDate: '2026-12-28',
        description: 'Rédiger le manuel utilisateur.'
      }
    ]
  },
  {
    id: 6,
    name: 'Plateforme E-Learning',
    description: 'Application de formation en ligne avec modules vidéo, quiz interactifs et attestations.',
    status: 'En cours',
    startDate: '2026-09-15',
    budget: 42000,
    tasks: [
      {
        id: 18,
        title: 'Lecteur vidéo adaptatif',
        priority: 'Haute',
        status: 'Terminé',
        assigneeId: 6,
        dueDate: '2026-10-28',
        description: 'Intégrer un lecteur vidéo supportant le streaming adaptatif et la reprise automatique de lecture.'
      },
      {
        id: 19,
        title: 'Moteur de quiz chronométrés',
        priority: 'Haute',
        status: 'Terminé',
        assigneeId: 5,
        dueDate: '2026-11-18',
        description: 'Implémenter les questions à choix multiples, le calcul du score final et la correction détaillée.'
      },
      {
        id: 20,
        title: 'Génération des certificats',
        priority: 'Moyenne',
        status: 'En cours',
        assigneeId: 9,
        dueDate: '2026-12-05',
        description: 'Créer un modèle d’attestation personnalisée téléchargeable dès validation du parcours.'
      },
      {
        id: 21,
        title: 'Suivi de progression formateur',
        priority: 'Basse',
        status: 'En attente',
        assigneeId: 10,
        dueDate: '2026-12-18'
      }
    ]
  },
  {
    id: 7,
    name: 'Refonte API Paiement',
    description: 'Intégration sécurisée des paiements par carte bancaire et portefeuille électronique.',
    status: 'Terminé',
    startDate: '2026-06-01',
    budget: 18500,
    tasks: [
      {
        id: 22,
        title: 'Connecteur passerelle bancaire',
        priority: 'Haute',
        status: 'Terminé',
        assigneeId: 5,
        dueDate: '2026-07-15',
        description: 'Implémenter les appels sécurisés vers la passerelle de paiement avec gestion des webhooks de confirmation.'
      },
      {
        id: 23,
        title: 'Journalisation des transactions',
        priority: 'Haute',
        status: 'Terminé',
        assigneeId: 6,
        dueDate: '2026-08-05'
      },
      {
        id: 24,
        title: 'Tests de charge et sécurité',
        priority: 'Haute',
        status: 'Terminé',
        assigneeId: 8,
        dueDate: '2026-08-25',
        description: 'Simuler les pics de trafic et vérifier la résistance aux tentatives de double débit.'
      },
      {
        id: 25,
        title: 'Mise en production',
        priority: 'Moyenne',
        status: 'Terminé',
        assigneeId: 7,
        dueDate: '2026-09-01'
      }
    ]
  },
  {
    id: 8,
    name: 'Système de Design UI',
    description: 'Bibliothèque de composants Angular partagés et charte graphique unifiée.',
    status: 'En cours',
    startDate: '2026-11-01',
    budget: 12000,
    tasks: [
      {
        id: 26,
        title: 'Palette de couleurs et typographie',
        priority: 'Haute',
        status: 'Terminé',
        assigneeId: 9,
        dueDate: '2026-11-12',
        description: 'Définir les tokens de couleurs clairs et sombres ainsi que la hiérarchie typographique.'
      },
      {
        id: 27,
        title: 'Composants boutons et formulaires',
        priority: 'Haute',
        status: 'En cours',
        assigneeId: 6,
        dueDate: '2026-12-06',
        description: 'Développer les champs texte, listes déroulantes et boutons accessibles au clavier.'
      },
      {
        id: 28,
        title: 'Modales et notifications',
        priority: 'Moyenne',
        status: 'En attente',
        assigneeId: 9,
        dueDate: '2026-12-15'
      },
      {
        id: 29,
        title: 'Tests d’accessibilité WCAG',
        priority: 'Moyenne',
        status: 'En attente',
        assigneeId: 8,
        dueDate: '2026-12-22',
        description: 'Vérifier les contrastes et la navigation lecteur d’écran sur chaque composant.'
      }
    ]
  },
  {
    id: 9,
    name: 'Tableau de Bord Analytique',
    description: 'Suivi en temps réel des KPIs métiers, ventes mensuelles et performance des équipes.',
    status: 'En attente',
    startDate: '2026-11-20',
    budget: 19800,
    tasks: [
      {
        id: 30,
        title: 'Spécification des indicateurs KPI',
        priority: 'Haute',
        status: 'En attente',
        assigneeId: 7,
        dueDate: '2026-12-05',
        description: 'Recenser avec la direction les indicateurs clés à afficher sur la page de synthèse.'
      },
      {
        id: 31,
        title: 'Graphiques revenus mensuels',
        priority: 'Moyenne',
        status: 'En attente',
        assigneeId: 10,
        dueDate: '2026-12-16'
      },
      {
        id: 32,
        title: 'Export Excel des rapports',
        priority: 'Basse',
        status: 'En attente',
        dueDate: '2027-01-10',
        description: 'Exporter les tableaux filtrés au format XLSX avec mise en forme des colonnes.'
      },
      {
        id: 33,
        title: 'Alertes automatiques par email',
        priority: 'Basse',
        status: 'En attente'
      }
    ]
  },
  {
    id: 10,
    name: 'Automatisation CI/CD & Cloud',
    description: 'Mise en place des pipelines de tests automatisés, conteneurisation Docker et déploiement continu.',
    status: 'En cours',
    startDate: '2026-10-05',
    budget: 9500,
    tasks: [
      {
        id: 34,
        title: 'Dockerisation front-end et API',
        priority: 'Haute',
        status: 'Terminé',
        assigneeId: 10,
        dueDate: '2026-10-22',
        description: 'Créer des images Docker multi-étapes légères pour le déploiement en staging et production.'
      },
      {
        id: 35,
        title: 'Pipeline GitHub Actions',
        priority: 'Haute',
        status: 'Terminé',
        assigneeId: 5,
        dueDate: '2026-11-08'
      },
      {
        id: 36,
        title: 'Tests end-to-end automatisés',
        priority: 'Moyenne',
        status: 'En cours',
        assigneeId: 8,
        dueDate: '2026-12-01',
        description: 'Exécuter automatiquement les scénarios critiques à chaque pull request avant la fusion.'
      },
      {
        id: 37,
        title: 'Monitoring et alertes serveur',
        priority: 'Moyenne',
        status: 'En cours',
        assigneeId: 10,
        dueDate: '2026-12-09'
      },
      {
        id: 38,
        title: 'Plan de reprise après incident',
        priority: 'Basse',
        status: 'En attente',
        assigneeId: 7,
        dueDate: '2026-12-30',
        description: 'Documenter la procédure de sauvegarde et de restauration rapide.'
      }
    ]
  }
];
