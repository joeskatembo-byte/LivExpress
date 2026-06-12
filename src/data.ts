export interface Neighborhood {
  id: string;
  name: string;
  zone: 'Centre' | 'Almadies-Ngor' | 'Banlieue-Proche' | 'Grand-Dakar' | 'Banlieue-Eloignee';
  distanceFactor: number; // custom multiplier for distance estimates
}

export interface PackageType {
  id: string;
  name: string;
  description: string;
  priceBase: number;
  icon: string;
  deliveryTime: string;
  maxWeight: string;
  features: string[];
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company?: string;
  rating: number;
  text: string;
  image: string;
  date: string;
}

export interface DeliveryStep {
  step: number;
  title: string;
  description: string;
  icon: string;
  highlightText: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export const DAKAR_NEIGHBORHOODS: Neighborhood[] = [
  { id: 'plateau', name: 'Dakar Plateau', zone: 'Centre', distanceFactor: 1.0 },
  { id: 'medina', name: 'Médina / Gueule Tapée', zone: 'Centre', distanceFactor: 1.1 },
  { id: 'point-e', name: 'Point E / Fann / Amitié', zone: 'Centre', distanceFactor: 1.2 },
  { id: 'mermoz', name: 'Mermoz / Sacré-Cœur', zone: 'Centre', distanceFactor: 1.3 },
  { id: 'ouakam', name: 'Ouakam / Mamelles', zone: 'Centre', distanceFactor: 1.4 },
  { id: 'almadies', name: 'Les Almadies', zone: 'Almadies-Ngor', distanceFactor: 1.7 },
  { id: 'ngor', name: 'Ngor / Yoff', zone: 'Almadies-Ngor', distanceFactor: 1.6 },
  { id: 'maristes', name: 'Hann Maristes', zone: 'Grand-Dakar', distanceFactor: 1.5 },
  { id: 'parcelles', name: 'Parcelles Assainies', zone: 'Grand-Dakar', distanceFactor: 1.8 },
  { id: 'pikine', name: 'Pikine', zone: 'Banlieue-Proche', distanceFactor: 2.2 },
  { id: 'guediawaye', name: 'Guédiawaye', zone: 'Banlieue-Proche', distanceFactor: 2.4 },
  { id: 'rufisque', name: 'Rufisque / Diamniadio', zone: 'Banlieue-Eloignee', distanceFactor: 3.5 },
];

export const PACKAGE_TYPES: PackageType[] = [
  {
    id: 'standard',
    name: 'Formule Classique 🛵',
    description: 'La solution économique par excellence pour vos courriers et petits colis.',
    priceBase: 1500,
    icon: 'Bike',
    deliveryTime: 'Moins de 2h',
    maxWeight: 'Jusqu\'à 8 kg',
    features: [
      'Suivi SMS basique',
      'Assurance standard incluse',
      'Idéal pour enveloppes & petits colis',
      'Du lundi au samedi, 8h - 19h'
    ]
  },
  {
    id: 'express',
    name: 'Formule Express Pro ⚡',
    description: 'La rapidité absolue. Idéale pour les e-commerçants et livraisons de repas.',
    priceBase: 2500,
    icon: 'Zap',
    deliveryTime: '30 à 45 minutes',
    maxWeight: 'Jusqu\'à 15 kg',
    features: [
      'Livreur dédié instantané',
      'Lien de suivi GPS en temps réel',
      'Assurance valeur déclarée jusqu\'à 150 000 FCFA',
      'Disponible 24h/24 et 7j/7',
      'Support client prioritaire WhatsApp'
    ]
  },
  {
    id: 'cargo',
    name: 'Formule Cargo / Van 📦',
    description: 'Pour vos objets encombrants ou livraisons groupées haute sécurité.',
    priceBase: 5000,
    icon: 'Truck',
    deliveryTime: 'Sur rendez-vous ou < 3h',
    maxWeight: 'Jusqu\'à 350 kg',
    features: [
      'Véhicule utilitaire climatisé',
      'Chargement et déchargement par nos agents',
      'Sécurisation antichoc des objets fragiles',
      'Parfait pour les déménagements de bureaux',
      'Facturation mensuelle pour entreprises'
    ]
  }
];

export const DELIVERY_STEPS: DeliveryStep[] = [
  {
    step: 1,
    title: 'Commandez en 1 Clic',
    description: 'Remplissez vos adresses de départ et de destination à Dakar directement sur l\'application ou via un message WhatsApp rapide.',
    icon: 'MapPin',
    highlightText: 'Saisie ultra-simplifiée'
  },
  {
    step: 2,
    title: 'Livreur Attribué',
    description: 'Notre algorithme de proximité attribue instantanément la course au coursier le plus proche de la zone de collecte.',
    icon: 'UserCheck',
    highlightText: 'Mise en relation en <3 minutes'
  },
  {
    step: 3,
    title: 'Suivi & Réception',
    description: 'Suivez le trajet de votre livreur en temps réel sur une carte interactive et recevez un SMS dès la remise en main propre.',
    icon: 'ShieldCheck',
    highlightText: 'Zéro stress, colis sécurisé'
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: '1',
    name: 'Fatou Diop',
    role: 'Créatrice de mode',
    company: 'Fatou Design Almadies',
    rating: 5,
    text: 'Grâce à LivrExpress, mes clientes reçoivent leurs robes de créateurs en moins d\'une heure partout à Dakar. Le suivi GPS rassure énormément et les livreurs sont toujours d\'une courtoisie remarquable !',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    date: 'Il y a 3 jours'
  },
  {
    id: '2',
    name: 'Mamadou Ndiaye',
    role: 'Responsable Opérations',
    company: 'Pharmacie du Plateau',
    rating: 5,
    text: 'Nous utilisons la formule Express Pro pour acheminer des produits médicaux urgents. Le service est irréprochable : ponctuel, méticuleux, disponible 24h/24. C\'est un partenaire de confiance inestimable.',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
    date: 'Il y a 1 semaine'
  },
  {
    id: '3',
    name: 'Aissatou Sow',
    role: 'Particulier',
    company: 'Résidente à Mermoz',
    rating: 5,
    text: 'J\'avais oublié mon ordinateur de travail à l\'université. J\'ai fait appel à LivrExpress : colis récupéré et livré en 35 minutes chrono pour seulement 2000 FCFA. Je recommande chaudement !',
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
    date: 'Il y a 2 semaines'
  }
];

export const FAQS: FAQItem[] = [
  {
    question: 'Combien de temps prend une livraison standard ?',
    answer: 'La formule Classique livre vos colis en moins de 2 heures partout dans Dakar Centre, et entre 2 et 3 heures pour la banlieue proche.'
  },
  {
    question: 'Quels sont vos moyens de paiement acceptés ?',
    answer: 'Nous acceptons les paiements Mobile Money (Orange Money, Wave) à distance ou directement lors de la livraison, ainsi que le paiement en espèces (cash) à la collecte ou à la remise du colis.'
  },
  {
    question: 'Proposez-vous des abonnements pour les entreprises ?',
    answer: 'Oui ! Nous proposons des tarifs dégressifs et des facturations simplifiées à la fin du mois pour les entreprises, boutiques e-commerce et restaurants effectuant plus de 15 livraisons par semaine. Contactez notre équipe commerciale via WhatsApp au +243 86 003 92 77.'
  },
  {
    question: 'Comment mon colis est-il assuré ?',
    answer: 'Chaque colis transporté par LivrExpress bénéficie d\'une assurance automatique contre la perte ou la détérioration accidentelle, couvrant sa valeur jusqu\'à concurrence de 50 000 FCFA en formule classique et 150 000 FCFA en formule Express Pro.'
  }
];
