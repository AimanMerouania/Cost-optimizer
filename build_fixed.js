const fs = require('fs');
const path = require('path');

const chapDir = path.join('temp_zip', 'chapitres');

// Helper to replace content
function updateFile(file, replacer) {
    const filePath = path.join(chapDir, file);
    if (!fs.existsSync(filePath)) return;
    let content = fs.readFileSync(filePath, 'utf8');
    content = replacer(content);
    fs.writeFileSync(filePath, content, 'utf8');
}

// 1. Context & Existant
updateFile('11_contexte_etude_existant.tex', (content) => {
    // Simplify SWOT
    const swot_pattern = /\\section\{Analyse SWOT\}[\s\S]*?(?=\\section\{Diagramme d'Ishikawa\})/g;
    const new_swot = "\\section{Analyse SWOT}\nL'analyse SWOT (Forces, Faiblesses, Opportunit\\'es, Menaces) de l'application montre que notre solution r\\'epond \\`a un r\\'eel besoin du march\\'e (Force et Opportunit\\'e) bien que l'adoption num\\'erique dans certaines r\\'egions agricoles puisse constituer un d\\'efi (Faiblesse et Menace).\n\n";
    content = content.replace(swot_pattern, new_swot);

    // Simplify Ishikawa
    const ishikawa_pattern = /\\section\{Diagramme d'Ishikawa\}[\s\S]*?(?=\\section\*\{Conclusion\})/g;
    const new_ishikawa = "\\section{Diagramme d'Ishikawa}\nLe diagramme d'Ishikawa nous a permis de structurer les causes des difficult\\'es li\\'ees \\`a la gestion financi\\`ere agricole. Ces causes s'articulent autour du Mat\\'eriel (absence d'outils num\\'eriques), du Milieu (environnement isol\\'e) et des M\\'ethodes (processus manuels). L'application r\\'epond \\`a ces enjeux en proposant un syst\\`eme centralis\\'e et adapt\\'e au contexte.\n\n";
    content = content.replace(ishikawa_pattern, new_ishikawa);

    // Remove Marchés cibles
    const marches_pattern = /\\subsubsection\{March\\'es cibles et positionnement\}[\s\S]*?(?=\\subsection\{La gamme de produits Rivulis\})/g;
    content = content.replace(marches_pattern, '');

    // Simplify Gammes de produits
    const gammes_pattern = /\\subsection\{La gamme de produits Rivulis\}[\s\S]*?(?=\\section\{Probl\\'ematique et opportunit\\'e d'innovation\})/g;
    const new_gammes = "\\subsection{La gamme de produits Rivulis}\nRivulis propose une large gamme de produits d'irrigation, incluant des gaines goutte-\\`a-goutte, des asperseurs, des filtres et des vannes, r\\'epondant aux besoins des diff\\'erents types de cultures et de terrains.\n\n";
    content = content.replace(gammes_pattern, new_gammes);

    return content;
});

// 2. Specs
updateFile('12_specifications_besoins.tex', (content) => {
    // Remove Personas
    const persona_pattern = /\\subsection\{Identification des utilisateurs types \(Personas\)\}[\s\S]*?(?=\\subsection\{Cartographie des processus m\\'etiers existants\})/g;
    content = content.replace(persona_pattern, '');

    // Remove Faisabilité technique
    const faisa_pattern = /\\subsection\{Faisabilit\\'e technique\}[\s\S]*?(?=\\subsection\{Faisabilit\\'e op\\'erationnelle et financi\\`ere\})/g;
    content = content.replace(faisa_pattern, '');

    return content;
});

// 3. Conception (Rewrite completely)
const chap4 = fs.readFileSync('chap4.tex', 'utf8');
// Fix any unresolved variables or backticks in chap4 if necessary, but it's safe.
fs.writeFileSync(path.join(chapDir, '13_conception_uml.tex'), chap4, 'utf8');

// 4. Architecture
updateFile('14_architecture_realisation.tex', (content) => {
    // Remove code blocks
    content = content.replace(/\\begin\{lstlisting\}[\s\S]*?\\end\{lstlisting\}/g, '');
    
    // Remove Frontend Architecture & CSS breakpoints
    const frontend_arch_pattern = /\\section\{Architecture technique d\\'etaill\\'ee du Frontend\}[\s\S]*?(?=\\section\*\{Conclusion\})/g;
    content = content.replace(frontend_arch_pattern, '');

    return content;
});

// 5. Deployment & Tests
updateFile('15_deploiement_tests.tex', (content) => {
    // Remove code blocks
    content = content.replace(/\\begin\{lstlisting\}[\s\S]*?\\end\{lstlisting\}/g, '');
    return content;
});

// Now flatten the file
let mainTex = fs.readFileSync(path.join('temp_zip', 'main.tex'), 'utf8');

// Replace \include with actual content
mainTex = mainTex.replace(/\\include\{chapitres\/(.*?)\}/g, (match, p1) => {
    const chapPath = path.join(chapDir, p1 + '.tex');
    if (fs.existsSync(chapPath)) {
        return fs.readFileSync(chapPath, 'utf8');
    }
    return match;
});

fs.writeFileSync('RAPPORT_FINAL_FLAT_FIXED.tex', mainTex, 'utf8');
console.log("RAPPORT_FINAL_FLAT_FIXED.tex has been built successfully.");
