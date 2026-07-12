const fs = require('fs');

const file_path = 'RAPPORT_FINAL_FLAT.tex';
let content = fs.readFileSync(file_path, 'utf8');

// 1. Replace Chapter 4 completely
const chap4_pattern = /% ==================== CHAPITRE 4 ====================[\s\S]*?% ==================== CHAPITRE 5 ====================/s;
const new_chap4 = fs.readFileSync('chap4.tex', 'utf8');

let new_content = content.replace(chap4_pattern, new_chap4);

// 2. Remove code blocks BEFORE \appendix
const appendix_index = new_content.indexOf('\\appendix');
if (appendix_index !== -1) {
    let main_content = new_content.substring(0, appendix_index);
    let appendix_content = new_content.substring(appendix_index);
    
    // Remove \begin{lstlisting} ... \end{lstlisting} from main content
    const lstlisting_pattern = /\\begin\{lstlisting\}[\s\S]*?\\end\{lstlisting\}/g;
    main_content = main_content.replace(lstlisting_pattern, '');
    
    new_content = main_content + appendix_content;
}

// 3. Specific Sections
// Remove Personas
const persona_pattern = /\\subsection\{Identification des utilisateurs types \(Personas\)\}[\s\S]*?(?=\\subsection\{Cartographie des processus m\\'etiers existants\})/g;
new_content = new_content.replace(persona_pattern, '');

// Simplify SWOT
const swot_pattern = /\\section\{Analyse SWOT\}[\s\S]*?(?=\\section\{Diagramme d'Ishikawa\})/g;
const new_swot = "\\section{Analyse SWOT}\nL'analyse SWOT (Forces, Faiblesses, Opportunit\\'es, Menaces) de l'application montre que notre solution r\\'epond \\`a un r\\'eel besoin du march\\'e (Force et Opportunit\\'e) bien que l'adoption num\\'erique dans certaines r\\'egions agricoles puisse constituer un d\\'efi (Faiblesse et Menace).\n\n";
new_content = new_content.replace(swot_pattern, new_swot);

// Simplify Ishikawa
const ishikawa_pattern = /\\section\{Diagramme d'Ishikawa\}[\s\S]*?(?=\\section\*\{Conclusion\})/g;
const new_ishikawa = "\\section{Diagramme d'Ishikawa}\nLe diagramme d'Ishikawa nous a permis de structurer les causes des difficult\\'es li\\'ees \\`a la gestion financi\\`ere agricole. Ces causes s'articulent autour du Mat\\'eriel (absence d'outils num\\'eriques), du Milieu (environnement isol\\'e) et des M\\'ethodes (processus manuels). L'application r\\'epond \\`a ces enjeux en proposant un syst\\`eme centralis\\'e et adapt\\'e au contexte.\n\n";
new_content = new_content.replace(ishikawa_pattern, new_ishikawa);

// Remove Faisabilité technique
const faisa_pattern = /\\subsection\{Faisabilit\\'e technique\}[\s\S]*?(?=\\subsection\{Faisabilit\\'e op\\'erationnelle et financi\\`ere\})/g;
new_content = new_content.replace(faisa_pattern, '');

// Remove Marchés cibles
const marches_pattern = /\\subsubsection\{March\\'es cibles et positionnement\}[\s\S]*?(?=\\subsection\{La gamme de produits Rivulis\})/g;
new_content = new_content.replace(marches_pattern, '');

// Simplify Gammes de produits
const gammes_pattern = /\\subsection\{La gamme de produits Rivulis\}[\s\S]*?(?=\\section\{Probl\\'ematique et opportunit\\'e d'innovation\})/g;
const new_gammes = "\\subsection{La gamme de produits Rivulis}\nRivulis propose une large gamme de produits d'irrigation, incluant des gaines goutte-\\`a-goutte, des asperseurs, des filtres et des vannes, r\\'epondant aux besoins des diff\\'erents types de cultures et de terrains.\n\n";
new_content = new_content.replace(gammes_pattern, new_gammes);

// Remove Frontend Architecture & CSS breakpoints
const frontend_arch_pattern = /\\section\{Architecture technique d\\'etaill\\'ee du Frontend\}[\s\S]*?(?=\\section\*\{Conclusion\})/g;
new_content = new_content.replace(frontend_arch_pattern, '');

// One last verification about Karima El Moutaouakil vs Safaa Achour
// The user hasn't explicitly answered, but the plan mentioned I will keep it as Karima.

fs.writeFileSync('RAPPORT_FINAL_FLAT.tex', new_content, 'utf8');
console.log("Successfully updated RAPPORT_FINAL_FLAT.tex");
