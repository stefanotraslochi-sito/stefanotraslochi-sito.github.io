// Impostazioni del sito, in un posto solo.
// Le chiavi di EmailJS qui sono PUBBLICHE (fatte per stare nella pagina). La chiave privata non va mai qui.
// EmailJS rifatto sul profilo Google di Stefano (Simone, martedì 8 dicembre 2026). Un solo modello per il modulo
// principale e per il fumetto WhatsApp. Se un valore è vuoto il modulo mostra «Invio non riuscito. Chiamaci al 320 892 1103».
window.SITO = {
  emailjs: {
    publicKey: 'Zo8nCmSs3sipb6W4c', // EmailJS > Account > General > Public Key (Simone, martedì 8 dicembre 2026)
    serviceId: 'service_sito',      // EmailJS > Email Services > il servizio Gmail (Simone, martedì 8 dicembre 2026)
    templateId: 'template_bhkhc79'  // EmailJS > Email Templates > il modello di Simone, uno solo per il modulo e per il fumetto WhatsApp
  },
  // dopo l'invio riuscito (relativo: vale sul provvisorio e sul dominio vero, piano 3.8)
  paginaGrazie: '/thankyoupage-a'
};
