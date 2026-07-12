const PDFDocument = require('pdfkit');
const fs = require('fs');

const images = [
    { title: "Diagramme des Cas d'Utilisation", file: 'diagramme_use_case.png' },
    { title: "Diagramme de Classes Métier", file: 'diagramme_classes.png' },
    { title: "Diagramme de Séquence : Authentification", file: 'diagramme_sequence_auth.png' },
    { title: "Diagramme de Séquence : Dépense", file: 'diagramme_sequence_cost.png' },
    { title: "Diagramme de Séquence : Budget", file: 'diagramme_sequence_budget.png' },
    { title: "Diagramme de Séquence : ROI", file: 'diagramme_sequence_roi.png' },
    { title: "Diagramme d'Activité : Dépense", file: 'diagramme_activite.png' },
    { title: "Diagramme de Déploiement", file: 'diagramme_deploiement.png' }
];

const doc = new PDFDocument({ autoFirstPage: false });
doc.pipe(fs.createWriteStream('Tous_Les_Diagrammes_Rivulis.pdf'));

for (let img of images) {
    if (fs.existsSync(img.file)) {
        // Create an A4 page, landscape
        doc.addPage({ size: 'A4', layout: 'landscape', margin: 30 });
        
        doc.fontSize(20).text(img.title, { align: 'center' });
        doc.moveDown(1);
        
        // Add the image, fit to the remaining page size
        doc.image(img.file, {
            fit: [doc.page.width - 60, doc.page.height - 80],
            align: 'center',
            valign: 'center'
        });
    } else {
        console.log(`Fichier manquant : ${img.file}`);
    }
}

doc.end();
console.log('PDF généré avec succès !');
