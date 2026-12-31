import type { PostContent } from '@/lib/blog/types'

export const content: PostContent = {
  updated: '2026-12-31',
  title: 'TikTok Wrapped 2026 : où trouver le récap officiel ?',
  description:
    'Retrouvez le récap de vos publications publiques sur TikTok et découvrez comment compter les vidéos vues en 2026 à partir de votre historique.',
  intro:
    'Pour revoir vos publications, cherchez « Recap Your 2026 » dans TikTok. Pour savoir combien de vidéos vous avez regardées, [[upload:analysez votre fichier de données TikTok]].',
  blocks: [
    { type: 'h2', text: 'Où trouver la rétrospective officielle de TikTok ?' },
    {
      type: 'p',
      text: 'Dans son [[tiktokRecap:annonce du 17 décembre]], TikTok présente une rétrospective de vos publications publiques de l’année. La période annoncée va du 22 décembre 2026 au 6 janvier 2027.',
    },
    {
      type: 'ol',
      items: [
        'Cherchez « Recap Your 2026 » dans l’onglet caméra, dans le fil « Pour toi » ou via la recherche TikTok.',
        'Appuyez sur ce bouton pour revoir vos publications. Vous pouvez autoriser TikTok à accéder à votre galerie si vous souhaitez ajouter des photos et vidéos personnelles.',
        'Vérifiez le montage et modifiez-le avant de le partager.',
      ],
    },
    { type: 'h2', text: 'Et si je publie rarement des vidéos ?' },
    {
      type: 'p',
      text: 'Même avec peu de publications, vous avez peut-être regardé des milliers de vidéos. [[home:L’outil gratuit TikTok Wrapped de TTWrapper]] analyse votre historique de visionnage. Consultez un [[example:exemple de résultats]] avant de demander vos données.',
    },
    {
      type: 'ol',
      items: [
        'Dans TikTok, ouvrez Profil → ☰ → Paramètres et confidentialité → Compte → Télécharger vos données.',
        'Sélectionnez toutes les données et le format JSON, puis envoyez la demande. La préparation du fichier peut prendre quelques jours.',
        'Revenez dans la rubrique de téléchargement, enregistrez le ZIP et [[upload:ouvrez-le dans l’analyseur]]. Vous pouvez aussi ouvrir le fichier JSON qu’il contient.',
      ],
    },
    { type: 'h2', text: 'Combien de vidéos ai-je vues en 2026 ?' },
    {
      type: 'p',
      text: 'Cherchez 2026 dans le détail de votre activité par année. Le total couvre tout l’historique du fichier. Avec 600 entrées en 2025 et 900 en 2026, vous verrez 1 500 au total et 900 pour 2026.',
    },
    {
      type: 'p',
      text: 'TTWrapper estime le temps de visionnage à 30 secondes par entrée, que vous ayez balayé l’écran aussitôt ou regardé la vidéo en entier. Vos heures de pointe et vos recherches fréquentes dépendent des données présentes dans le fichier.',
    },
    {
      type: 'p',
      text: 'Votre fichier peut contenir des messages privés et des recherches. Votre navigateur le traite localement. Gardez l’original pour vous et vérifiez vos résultats avant de les partager. [[/blog/is-it-safe-to-upload-tiktok-data-online:Lire le guide de confidentialité]].',
    },
  ],
  faq: [
    {
      q: 'Le TikTok Wrapped de TTWrapper est-il officiel ?',
      a: 'TTWrapper est un outil indépendant qui analyse votre historique de visionnage. La rétrospective officielle de TikTok rassemble vos publications publiques.',
    },
    {
      q: 'Puis-je consulter mon historique après le 6 janvier 2027 ?',
      a: 'Oui. Cette date concerne la rétrospective dans l’application. Vous pouvez demander vos données plus tard et analyser l’historique fourni par TikTok.',
    },
    {
      q: 'Dois-je communiquer mon mot de passe ?',
      a: 'Non. Demandez vos données directement dans TikTok. TTWrapper lit le ZIP ou le JSON dans votre navigateur sans vous demander de vous connecter.',
    },
  ],
}
