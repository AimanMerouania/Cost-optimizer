import re

def refactor_latex(file_path, output_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()

    # 1. Replace Chapter 4 completely
    chap4_pattern = re.compile(r'% ==================== CHAPITRE 4 ====================.*?(?=% ==================== CHAPITRE 5 ====================)', re.DOTALL)
    
    new_chap4 = r"""% ==================== CHAPITRE 4 ====================
\chapter{Conception du syst\`eme : Mod\'elisation UML}

\vspace{-5mm}
\begin{center}
\textcolor{emsigold}{\rule{80mm}{1pt}}
\end{center}
\vspace{5mm}

\section*{Introduction}
\addcontentsline{toc}{section}{Introduction}

Apr\`es avoir identifi\'e et sp\'ecifi\'e les besoins fonctionnels et non fonctionnels de l'application \textit{Rivulis Cost Optimizer}, ce quatri\`eme chapitre est enti\`erement consacr\'e \`a la phase de \textbf{conception}. Nous utiliserons le \textbf{langage UML (Unified Modeling Language)}, le standard industriel de r\'ef\'erence pour la mod\'elisation des syst\`emes d'information orient\'es objet.

\section{Conception globale : Cas d'utilisation}

\subsection{Identification des acteurs}
L'acteur principal de notre syst\`eme est l'\textbf{Administrateur (G\'erant)}. Il repr\'esente l'utilisateur final de l'application, disposant d'un acc\`es complet et s\'ecuris\'e \`a l'ensemble des fonctionnalit\'es. Il est responsable de la saisie des donn\'ees agricoles et financi\`eres, de la gestion du personnel, et de l'analyse des tableaux de bord.

\subsection{Diagramme de cas d'utilisation global}

Le diagramme de cas d'utilisation d\'ecrit les interactions principales entre le g\'erant et le syst\`eme Rivulis Cost Optimizer. 

\begin{figure}[h!]
    \centering
    \includegraphics[width=\linewidth]{diagramme_use_case.png}
    \caption{Diagramme de cas d'utilisation global du syst\`eme}
    \label{fig:use-case-global}
\end{figure}

Comme illustr\'e dans la figure~\ref{fig:use-case-global}, le g\'erant interagit avec plusieurs modules diff\'erents. Tous ces modules n\'ecessitent une authentification pr\'ealable, ce qui est mod\'elis\'e par une relation \texttt{<<include>>} syst\'ematique vers le cas d'utilisation \og S'authentifier \fg{}.

\begin{itemize}[leftmargin=*, label={\textcolor{emsigreen}{\textbullet}}]
    \item \textbf{S'authentifier :} C'est le point d'entr\'ee obligatoire. Le syst\`eme v\'erifie les identifiants de l'utilisateur et g\'en\`ere une session s\'ecuris\'ee.
    \item \textbf{G\'erer les Cultures :} L'utilisateur peut cr\'eer de nouvelles parcelles, les modifier, ou suivre leur \'evolution.
    \item \textbf{G\'erer les Co\^uts :} Permet la saisie des d\'epenses (OPEX et CAPEX). Ce cas d'utilisation peut optionnellement d\'eclencher des alertes, d'o\`u la relation \texttt{<<extend>>} vers la gestion des budgets.
    \item \textbf{Enregistrer les R\'ecoltes :} Fondamental pour le calcul des revenus, l'utilisateur d\'eclare les quantit\'es r\'ecolt\'ees et le prix de vente.
    \item \textbf{G\'erer les Ouvriers :} Permet d'administrer le personnel, qu'il soit permanent ou saisonnier, et de calculer les salaires avec les d\'eductions associ\'ees.
    \item \textbf{G\'erer l'Inventaire :} Assure le suivi des quantit\'es d'intrants (fertilisants, produits phytosanitaires, etc.) et alerte en cas de stock bas.
    \item \textbf{Suivre l'Irrigation :} Suivi pr\'ecis des sessions d'irrigation, de la consommation en eau et en \'energie.
    \item \textbf{G\'erer les Budgets :} L'utilisateur d\'efinit des enveloppes budg\'etaires pour contr\^oler les d\'epenses.
    \item \textbf{Consulter le Tableau de Bord :} G\'en\'eration et affichage en temps r\'eel des KPIs et du Retour sur Investissement (ROI).
    \item \textbf{Planifier les T\^aches :} Gestion op\'erationnelle via un tableau Kanban pour organiser le travail quotidien.
    \item \textbf{Consulter le Journal d'Audit :} Acc\`es \`a l'historique complet des actions effectu\'ees pour garantir la tra\c{c}abilit\'e.
\end{itemize}

\section{Diagramme d'\'etats-transitions}

Le diagramme d'\'etats-transitions d\'ecrit les diff\'erents \'etats que peut prendre une culture tout au long de son cycle de vie agricole au sein de la plateforme.

\begin{figure}[h!]
    \centering
    \includegraphics[width=0.8\linewidth]{diagramme_etats.png}
    \caption{Diagramme d'\'etats-transitions du cycle de vie d'une culture}
    \label{fig:state-culture}
\end{figure}

La figure~\ref{fig:state-culture} pr\'esente cinq \'etats distincts pour une entit\'e culture~:
\begin{itemize}[leftmargin=*, label={\textcolor{emsigreen}{\textbullet}}]
    \item \textbf{BROUILLON :} \'Etat initial lors de la cr\'eation de la fiche de culture, avant que la plantation physique n'ait eu lieu. Depuis cet \'etat, la culture peut \^etre annul\'ee et passer directement \`a l'\'etat ARCHIV\'EE.
    \item \textbf{PLANT\'EE :} Une fois la date de semis atteinte, la culture passe en \'etat plant\'e. C'est \`a partir de ce moment que les co\^uts li\'es commencent r\'eellement \`a \^etre engag\'es sur le terrain.
    \item \textbf{EN CROISSANCE :} Cet \'etat repr\'esente la phase de d\'eveloppement v\'eg\'etatif de la plante, suite aux premi\`eres observations sur le terrain.
    \item \textbf{R\'ECOLT\'EE :} Cet \'etat est atteint d\`es l'enregistrement de la premi\`ere r\'ecolte. Comme une culture peut faire l'objet de plusieurs r\'ecoltes successives, une auto-transition permet de rester dans cet \'etat.
    \item \textbf{ARCHIV\'EE :} \'Etat final atteint lors de la cl\^oture de la saison agricole. La culture est conserv\'ee \`a des fins d'historisation et d'analyse comparative pour les ann\'ees futures.
\end{itemize}

\section{Diagramme de classes}

Le diagramme de classes repr\'esente la structure statique du syst\`eme en d\'efinissant les entit\'es m\'etier, leurs attributs, leurs m\'ethodes principales et les relations qui les lient.

\begin{figure}[h!]
    \centering
    \includegraphics[width=\linewidth]{diagramme_classes.png}
    \caption{Diagramme de classes de l'application}
    \label{fig:class-diagram}
\end{figure}

Comme pr\'esent\'e dans la figure~\ref{fig:class-diagram}, le mod\`ele de donn\'ees s'articule autour de l'entit\'e centrale \textbf{Utilisateur}. Cette entit\'e est li\'ee par des relations de composition fortes avec les \textbf{Cultures}, les \textbf{Ouvriers}, les \textbf{Budgets}, les \textbf{Articles d'Inventaire} et le \textbf{Journal d'Audit}. Cette structure traduit techniquement le besoin d'isolation des donn\'ees (architecture Multi-tenant), garantissant que chaque ressource appartient strictement \`a l'utilisateur qui l'a cr\'e\'ee.

L'entit\'e \textbf{Culture} est au c\oe{}ur de l'activit\'e agricole. Elle compose plusieurs sous-entit\'es op\'erationnelles et financi\`eres :
\begin{itemize}[leftmargin=*, label={\textcolor{emsigreen}{\textbullet}}]
    \item Les \textbf{Co\^uts} (Cout), qui peuvent \^etre des charges op\'erationnelles (OPEX) ou des investissements amortissables (CAPEX).
    \item Les \textbf{R\'ecoltes} (Recolte), contenant les quantit\'es et les prix unitaires, dont la m\'ethode \texttt{calculerRevenu()} permet d'alimenter le b\'en\'efice.
    \item L'\textbf{Irrigation}, qui historise les volumes d'eau et les co\^uts \'energ\'etiques associ\'es.
    \item Les \textbf{T\^aches} (Tache), qui permettent la planification op\'erationnelle. Les t\^aches sont \'egalement li\'ees aux ouvriers charg\'es de les ex\'ecuter.
\end{itemize}

\section{Diagrammes de s\'equence}

Les diagrammes de s\'equence mod\'elisent les interactions dynamiques entre les diff\'erents composants du syst\`eme (Frontend, Contr\^oleurs, Services, Base de donn\'ees) de fa\c{c}on chronologique.

\subsection{Processus d'authentification}

\begin{figure}[h!]
    \centering
    \includegraphics[width=\linewidth]{diagramme_sequence_auth.png}
    \caption{Diagramme de s\'equence de l'authentification s\'ecuris\'ee}
    \label{fig:seq-auth}
\end{figure}

Le processus d'authentification est s\'ecuris\'e par un m\'ecanisme de jeton (JWT). Le g\'erant saisit ses identifiants qui sont transmis via le Frontend \`a l'\texttt{AuthController}. Ce dernier d\'el\`egue la v\'erification \`a l'\texttt{AuthService}. Le service interroge la base de donn\'ees pour r\'ecup\'erer l'utilisateur et v\'erifie la correspondance du mot de passe \`a l'aide de l'algorithme BCrypt. Si l'authentification r\'eussit, un token JWT est g\'en\'er\'e par le \texttt{JwtUtil} et retourn\'e au Frontend, qui le stocke localement et redirige l'utilisateur vers le tableau de bord.

\subsection{Enregistrement d'un co\^ut et v\'erification budg\'etaire}

\begin{figure}[h!]
    \centering
    \includegraphics[width=\linewidth]{diagramme_sequence_cost.png}
    \caption{Diagramme de s\'equence de l'enregistrement d'une d\'epense}
    \label{fig:seq-cost}
\end{figure}

Ce diagramme d\'etaille le traitement d'une nouvelle d\'epense. Lors de la soumission, le \texttt{CostController} fait appel au \texttt{CostService}. Ce dernier effectue d'abord un calcul m\'etier pour qualifier la d\'epense (OPEX ou CAPEX avec amortissement). Ensuite, le service interagit avec le \texttt{BudgetService} pour v\'erifier si la d\'epense n'entra\^ine pas un d\'epassement de l'enveloppe budg\'etaire d\'efinie par l'utilisateur. Une fois cette validation effectu\'ee, la d\'epense est persist\'ee en base de donn\'ees et une r\'eponse confirmant l'enregistrement est renvoy\'ee au client.

\subsection{Calcul automatique du ROI}

\begin{figure}[h!]
    \centering
    \includegraphics[width=\linewidth]{diagramme_sequence_roi.png}
    \caption{Diagramme de s\'equence du calcul dynamique du ROI}
    \label{fig:seq-roi}
\end{figure}

Le calcul du Retour sur Investissement (ROI) est crucial pour l'aide \`a la d\'ecision. Lors de l'acc\`es au tableau de bord, le \texttt{StatisticsService} ex\'ecute plusieurs requ\^etes en parall\`ele vers la base de donn\'ees pour r\'ecup\'erer : le total des d\'epenses OPEX, le total des d\'epenses CAPEX amorties, et le revenu total issu des r\'ecoltes. Le service consolide ensuite ces informations en calculant d'abord le b\'en\'efice (Revenus $-$ Charges) puis le ROI en pourcentage. Ces donn\'ees sont finalement format\'ees en JSON et retourn\'ees au Frontend pour affichage.

\section{Conception d\'etaill\'ee : Architecture et d\'eploiement}

Cette section plonge dans l'architecture logicielle et mat\'erielle qui soutient l'application, en s'assurant d'une conception modulaire, \'evolutive et r\'esiliente.

\subsection{Diagramme de composants}

Le diagramme de composants illustre la structure et l'organisation modulaire du code, en se concentrant ici sur l'architecture Frontend (React).

\begin{figure}[h!]
    \centering
    \includegraphics[width=0.9\linewidth]{diagramme_composants.png}
    \caption{Diagramme de composants de l'architecture Frontend}
    \label{fig:composants}
\end{figure}

L'application Frontend est structur\'ee de mani\`ere hi\'erarchique autour d'un composant racine \texttt{App.tsx} qui int\`egre un syst\`eme de routage (\texttt{React Router}). Ce routeur dispatche la navigation vers deux grands modules :
\begin{itemize}[leftmargin=*, label={\textcolor{emsigreen}{\textbullet}}]
    \item \textbf{Le module d'authentification (\texttt{AuthModule})} qui g\`ere les pages de connexion et d'inscription isol\'ees du reste de l'application.
    \item \textbf{La disposition principale (\texttt{MainLayout})} qui enveloppe les composants r\'eutilisables comme la barre de navigation lat\'erale (\texttt{Sidebar}) et la barre sup\'erieure.
\end{itemize}
Le c\oe{}ur de l'application est ensuite divis\'e en modules fonctionnels sp\'ecifiques tels que le \texttt{DashboardModule} (graphiques et statistiques), le \texttt{CropsModule} (liste et formulaire de cultures), et le \texttt{FinanceModule} (gestion des co\^uts et alertes budg\'etaires). Cette modularit\'e garantit un code maintenable et permet un d\'eveloppement ind\'ependant de chaque fonctionnalit\'e.

\subsection{Diagramme de d\'eploiement}

Le diagramme de d\'eploiement d\'ecrit l'infrastructure physique et l'environnement d'ex\'ecution sur lesquels le syst\`eme est d\'eploy\'e.

\begin{figure}[h!]
    \centering
    \includegraphics[width=\linewidth]{diagramme_deploiement.png}
    \caption{Diagramme de d\'eploiement en conteneurs}
    \label{fig:deploiement}
\end{figure}

L'architecture de d\'eploiement s'appuie fortement sur la conteneurisation via \textbf{Docker}. Le syst\`eme est r\'eparti en trois conteneurs distincts h\'eberg\'es sur un m\^eme serveur physique ou virtuel :
\begin{itemize}[leftmargin=*, label={\textcolor{emsigreen}{\textbullet}}]
    \item \textbf{Le conteneur Frontend :} Un serveur NGINX charg\'e de distribuer les fichiers statiques de l'application React au navigateur client via une connexion s\'ecuris\'ee HTTPS.
    \item \textbf{Le conteneur Backend :} Le c\oe{}ur logique de l'application ex\'ecutant la JVM et l'application Spring Boot. Il expose une API REST sur le port 8080, prot\'eg\'ee par Spring Security, et orchestre les flux de donn\'ees via Hibernate ORM.
    \item \textbf{Le conteneur Base de donn\'ees :} Un serveur PostgreSQL 15, stockant de fa\c{c}on p\'erenne l'ensemble des donn\'ees. Il est hautement s\'ecuris\'e puisqu'il ne communique qu'avec le conteneur Backend via un r\'eseau Docker interne sur le port 5432, n'\'etant pas expos\'e directement sur Internet.
\end{itemize}
Cette s\'eparation garantit la scalabilit\'e horizontale, facilite les mises \`a jour sans interruption de service, et isole les risques s\'ecuritaires.

\section*{Conclusion}
\addcontentsline{toc}{section}{Conclusion}

Ce chapitre a pr\'esent\'e la mod\'elisation UML d\'etaill\'ee du syst\`eme, depuis les cas d'utilisation haut niveau jusqu'\`a la conception des composants et du d\'eploiement en conteneurs. Ces choix architecturaux garantissent que l'application Rivulis Cost Optimizer est non seulement fonctionnelle et s\'ecuris\'ee, mais \'egalement con\c{c}ue pour \'evoluer facilement \`a l'avenir. Le chapitre suivant s'attachera \`a d\'ecrire l'architecture technique retenue pour impl\'ementer cette conception.

"""
    
    content = chap4_pattern.sub(new_chap4, content)

    # 2. Remove code blocks BEFORE the \appendix section
    appendix_index = content.find(r'\appendix')
    if appendix_index != -1:
        main_content = content[:appendix_index]
        appendix_content = content[appendix_index:]
        
        # Remove \begin{lstlisting} ... \end{lstlisting} from main content
        lstlisting_pattern = re.compile(r'\\begin\{lstlisting\}.*?\\end\{lstlisting\}', re.DOTALL)
        
        # We also need to remove sentences immediately preceding the code blocks that introduce them, but it's risky to use regex.
        # Let's just remove the blocks themselves.
        main_content = lstlisting_pattern.sub('', main_content)
        
        content = main_content + appendix_content

    # 3. Remove/Simplify specific sections
    
    # Remove Personas (Tableaux Personas) - around \subsection{Identification des utilisateurs types (Personas)}
    persona_pattern = re.compile(r'\\subsection\{Identification des utilisateurs types \(Personas\)\}.*?(?=\\subsection\{Cartographie des processus métiers existants\})', re.DOTALL)
    content = persona_pattern.sub('', content)
    
    # Simplify SWOT (keep header and a brief sentence)
    swot_pattern = re.compile(r'\\section\{Analyse SWOT\}.*?(?=\\section\{Diagramme d\'Ishikawa\})', re.DOTALL)
    new_swot = r"""\section{Analyse SWOT}
L'analyse SWOT (Forces, Faiblesses, Opportunit\'es, Menaces) de l'application montre que notre solution r\'epond \`a un r\'eel besoin du march\'e (Force et Opportunit\'e) bien que l'adoption num\'erique dans certaines r\'egions agricoles puisse constituer un d\'efi (Faiblesse et Menace).

"""
    content = swot_pattern.sub(new_swot, content)
    
    # Simplify Ishikawa
    ishikawa_pattern = re.compile(r'(\\section\{Diagramme d\'Ishikawa\}).*?(?=\\section\*\{Conclusion\})', re.DOTALL)
    new_ishikawa = r"""\1
Le diagramme d'Ishikawa nous a permis de structurer les causes des difficult\'es li\'ees \`a la gestion financi\`ere agricole. Ces causes s'articulent autour du Mat\'eriel (absence d'outils num\'eriques), du Milieu (environnement isol\'e) et des M\'ethodes (processus manuels). L'application r\'epond \`a ces enjeux en proposant un syst\`eme centralis\'e et adapt\'e au contexte.

"""
    content = ishikawa_pattern.sub(new_ishikawa, content)

    # Remove Faisabilité technique détaillée
    faisa_pattern = re.compile(r'\\subsection\{Faisabilit\\\'e technique\}.*?(?=\\subsection\{Faisabilit\\\'e op\\\'erationnelle et financi\\\'ere\})', re.DOTALL)
    content = faisa_pattern.sub('', content)

    # Remove Marchés cibles (tab)
    marches_pattern = re.compile(r'\\subsubsection\{March\\\'es cibles et positionnement\}.*?(?=\\subsection\{La gamme de produits Rivulis\})', re.DOTALL)
    content = marches_pattern.sub('', content)

    # Simplify Gammes de produits
    gammes_pattern = re.compile(r'\\subsection\{La gamme de produits Rivulis\}.*?(?=\\section\{Probl\\\'ematique et opportunit\\\'e d\'innovation\})', re.DOTALL)
    new_gammes = r"""\subsection{La gamme de produits Rivulis}
Rivulis propose une large gamme de produits d'irrigation, incluant des gaines goutte-\`a-goutte, des asperseurs, des filtres et des vannes, r\'epondant aux besoins des diff\'erents types de cultures et de terrains.

"""
    content = gammes_pattern.sub(new_gammes, content)

    # Remove Architecture frontend détaillée & CSS breakpoints
    frontend_arch_pattern = re.compile(r'\\section\{Architecture technique d\\\'etaill\\\'ee du Frontend\}.*?(?=\\section\*\{Conclusion\})', re.DOTALL)
    content = frontend_arch_pattern.sub('', content)

    with open(output_path, 'w', encoding='utf-8') as f:
        f.write(content)

if __name__ == "__main__":
    refactor_latex(r'c:\Users\USER\.gemini\antigravity\scratch\rivulis-cost-optimizer\RAPPORT_FINAL_FLAT.tex', 
                   r'c:\Users\USER\.gemini\antigravity\scratch\rivulis-cost-optimizer\RAPPORT_FINAL_FLAT.tex')
    print("Done")
