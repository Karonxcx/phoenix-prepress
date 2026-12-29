/* ============================================================================
 *  PHOENIX PREPRESS v3.0 (Extension Adobe Illustrator)
 *  Suppression Calques Masques | Vectorisation Selective | Fonds Perdus | PDF & AI
 *  Concu par AMRANI Hani — Gratuit & Illimite
 * ============================================================================ */

// =========================================================================
// 1. UTILITAIRES JSON & PARAMETRES ES3
// =========================================================================
function phxJsonEscape(s) {
    var out = "";
    var str = String(s);
    for (var i = 0; i < str.length; i++) {
        var ch = str.charAt(i);
        var code = str.charCodeAt(i);
        if (ch === "\\") { out += "\\\\"; }
        else if (ch === "\"") { out += "\\\""; }
        else if (ch === "\n") { out += "\\n"; }
        else if (ch === "\r") { out += "\\r"; }
        else if (ch === "\t") { out += "\\t"; }
        else if (code < 32) { out += " "; }
        else { out += ch; }
    }
    return "\"" + out + "\"";
}

function phxJsonStringify(val) {
    if (val === null || typeof val === "undefined") {
        return "null";
    }
    var t = typeof val;
    if (t === "boolean") {
        return val ? "true" : "false";
    }
    if (t === "number") {
        return isFinite(val) ? String(val) : "0";
    }
    if (t === "string") {
        return phxJsonEscape(val);
    }
    if (val instanceof Array) {
        var arrParts = [];
        for (var i = 0; i < val.length; i++) {
            arrParts.push(phxJsonStringify(val[i]));
        }
        return "[" + arrParts.join(",") + "]";
    }
    var objParts = [];
    for (var k in val) {
        if (val.hasOwnProperty(k)) {
            objParts.push(phxJsonEscape(k) + ":" + phxJsonStringify(val[k]));
        }
    }
    return "{" + objParts.join(",") + "}";
}

function phxParseParams(str) {
    var map = {};
    if (!str) {
        return map;
    }
    var pairs = String(str).split("&");
    for (var i = 0; i < pairs.length; i++) {
        var idx = pairs[i].indexOf("=");
        if (idx > 0) {
            var k = pairs[i].substring(0, idx);
            var v = pairs[i].substring(idx + 1);
            try { k = decodeURIComponent(k); } catch (e) {}
            try { v = decodeURIComponent(v); } catch (e) {}
            map[k] = v;
        }
    }
    return map;
}

// =========================================================================
// 2. API EXPOSEE AU PANNEAU HTML (CEP)
// =========================================================================
function PHX_getState() {
    try {
        var docInfo = {
            hasDoc: false,
            saved: false,
            name: "",
            baseName: "",
            ext: ".ai",
            artboards: 0,
            colorSpace: "",
            isCMYK: true
        };

        if (app.documents.length > 0) {
            var doc = app.activeDocument;
            docInfo.hasDoc = true;
            docInfo.name = doc.name;
            docInfo.artboards = doc.artboards.length;
            docInfo.isCMYK = (doc.documentColorSpace === DocumentColorSpace.CMYK);
            docInfo.colorSpace = docInfo.isCMYK ? "CMJN" : "RVB";

            var fOrig = null;
            try {
                if (doc.path && doc.path != "") {
                    fOrig = doc.fullName;
                }
            } catch (e) {}

            docInfo.saved = (fOrig !== null && fOrig.exists);
            var dp = doc.name.lastIndexOf(".");
            docInfo.baseName = (dp !== -1) ? doc.name.substring(0, dp) : doc.name;
            docInfo.ext = (dp !== -1) ? doc.name.substring(dp).toLowerCase() : ".ai";
        }

        var pdfPresets = [];
        try {
            if (app.PDFPresetsList && app.PDFPresetsList.length > 0) {
                for (var pr = 0; pr < app.PDFPresetsList.length; pr++) {
                    pdfPresets.push(app.PDFPresetsList[pr]);
                }
            }
        } catch (e) {}
        if (pdfPresets.length === 0) {
            pdfPresets = ["[Qualit\u00E9 sup\u00E9rieure]", "[High Quality Print]"];
        }

        return phxJsonStringify({
            ok: true,
            doc: docInfo,
            pdfPresets: pdfPresets
        });
    } catch (e) {
        return phxJsonStringify({ ok: false, error: e.message });
    }
}

// =========================================================================
// 3. MOTEUR D'EXECUTION PHOENIX PREPRESS
// =========================================================================
function PHX_runJob(encodedParams) {
    if (app.documents.length === 0) {
        return phxJsonStringify({ ok: false, error: "Veuillez ouvrir un document Illustrator avant de lancer le traitement." });
    }

    var doc = app.activeDocument;
    var fichierOriginal = null;
    try {
        if (doc.path && doc.path != "") {
            fichierOriginal = doc.fullName;
        }
    } catch (e) {}

    if (!fichierOriginal || !fichierOriginal.exists) {
        return phxJsonStringify({ ok: false, error: "Veuillez d'abord enregistrer votre fichier Illustrator (.ai) sur votre ordinateur." });
    }

    var opt = phxParseParams(encodedParams);
    function isTrue(k) { return opt[k] === "1" || opt[k] === "true"; }

    if (!doc.saved) {
        var saveNow = confirm("Votre document contient des modifications non enregistrees.\nVoulez-vous enregistrer l'original avant de lancer le traitement ?");
        if (saveNow) {
            doc.save();
        }
    }

    var originalInteraction = app.userInteractionLevel;
    app.userInteractionLevel = UserInteractionLevel.DONTDISPLAYALERTS;

    var dossierParent = fichierOriginal.parent;
    var nomComplet    = fichierOriginal.name;
    var dernierPoint  = nomComplet.lastIndexOf(".");
    var nomBaseDoc    = (dernierPoint !== -1) ? nomComplet.substring(0, dernierPoint) : nomComplet;
    var extensionDoc  = (dernierPoint !== -1) ? nomComplet.substring(dernierPoint).toLowerCase() : ".ai";
    var nbPlans       = doc.artboards.length;

    var MM_TO_PT           = 2.83464567;
    var missingLinks       = 0;
    var deletedLayersCount = 0;
    var logs               = [];
    var createdExports = [];
    var tmpCreated = false;
    var validatedRange = null;
    var didSaveAs          = false;
    var etape              = "Initialisation";
    var tmpFolderToClean   = null;

    function nettoyerNomFichier(nom) {
        var clean = String(nom || "").replace(/[\\\/\:\*\?\"\<\>\|]/g, "_");
        clean = clean.replace(/^\s+|\s+$/g, "").replace(/\.+$/, "");
        return (clean === "") ? "Plan" : clean;
    }

    function estCalqueVisible(calque) {
        var cur = calque;
        while (cur && cur.typename === "Layer") {
            if (!cur.visible) { return false; }
            cur = cur.parent;
        }
        return true;
    }

    function estObjetVisible(item) {
        try {
            if (item.hidden) { return false; }
            if (item.layer && !estCalqueVisible(item.layer)) { return false; }
        } catch (e) {}
        return true;
    }

    function supprimerCalquesMasques(calques, isRoot) {
        for (var i = calques.length - 1; i >= 0; i--) {
            var lyr = calques[i];
            try {
                if (!lyr.visible) {
                    if (isRoot && calques.length <= 1) { continue; }
                    lyr.locked = false;
                    lyr.remove();
                    deletedLayersCount++;
                } else if (lyr.layers.length > 0) {
                    var etaitVerrouille = lyr.locked;
                    if (etaitVerrouille) { lyr.locked = false; }
                    supprimerCalquesMasques(lyr.layers, false);
                    if (etaitVerrouille) { lyr.locked = true; }
                }
            } catch (e) {}
        }
    }

    function deverrouillerCalquesVisibles(calques) {
        for (var i = 0; i < calques.length; i++) {
            try {
                if (calques[i].visible) {
                    calques[i].locked = false;
                    if (calques[i].layers.length > 0) {
                        deverrouillerCalquesVisibles(calques[i].layers);
                    }
                }
            } catch (e) {}
        }
    }

    function parseArtboardRange(rangeStr, maxAB) {
        var indices = [], seen = {}, parts = String(rangeStr || "").split(",");
        for (var i = 0; i < parts.length; i++) {
            var match = /^\s*(\d+)\s*(?:-\s*(\d+)\s*)?$/.exec(parts[i]);
            if (!match) throw new Error("Plage invalide. Exemple : 1-3, 5.");
            var start = Number(match[1]), end = match[2] ? Number(match[2]) : start;
            if (start < 1 || end < 1 || start > maxAB || end > maxAB)
                throw new Error("La plage dépasse les plans du document.");
            for (var k = Math.min(start, end); k <= Math.max(start, end); k++) {
                if (!seen["$" + k]) { seen["$" + k] = true; indices.push(k - 1); }
            }
        }
        return indices;
    }

    var chosenPreset = opt.pdfPreset || "";
    var trimMarks    = isTrue("trimMarks");
    var regMarks     = isTrue("regMarks");

    function creerOptionsPDF(preserveEdit) {
        var pdfOpts = new PDFSaveOptions();
        if (chosenPreset !== "") {
            try { pdfOpts.pDFPreset = chosenPreset; }
            catch (e) { pdfOpts.compatibility = PDFCompatibility.ACROBAT5; }
        }
        try { pdfOpts.trimMarks = trimMarks; } catch (e) {}
        try { pdfOpts.registrationMarks = regMarks; } catch (e) {}
        try { pdfOpts.viewAfterSaving = false; } catch (e) {}
        try {
            if (chosenPreset.toUpperCase().indexOf("PDF/X") === -1) {
                pdfOpts.preserveEditability = preserveEdit;
            } else {
                pdfOpts.preserveEditability = false;
            }
        } catch (e) {}
        if (bleedModeIdx === 1 || bleedModeIdx === 2) {
            var points = bleedModeIdx === 1 ? forcedBleedMM * MM_TO_PT : 0;
            pdfOpts.bleedLink = true;
            pdfOpts.bleedOffsetRect = [points, points, points, points];
        }
        return pdfOpts;
    }

    var bleedModeIdx = parseInt(opt.bleedMode || "0", 10);
    var forcedBleedMM = 0;
    if (bleedModeIdx === 1) {
        forcedBleedMM = parseFloat(String(opt.bleedMM || "0").replace(",", "."));
    }

    try {
        if (isTrue("exportAB") && opt.rangeMode === "custom")
            validatedRange = parseArtboardRange(opt.abRange, nbPlans);
        if (bleedModeIdx === 1 && (!isFinite(forcedBleedMM) || forcedBleedMM < 0 || forcedBleedMM > 100))
            throw new Error("Le fond perdu doit être compris entre 0 et 100 mm.");
        // A. Suppression calques masques
        if (isTrue("deleteHidden")) {
            etape = "Suppression des calques masques";
            supprimerCalquesMasques(doc.layers, true);
            if (deletedLayersCount > 0) {
                logs.push("- " + deletedLayersCount + " calque(s) masque(s) supprime(s)");
            }
        }

        // B. Deverrouillage visibles
        if (isTrue("unlock")) {
            etape = "Deverrouillage des calques et objets visibles";
            deverrouillerCalquesVisibles(doc.layers);
            for (var j = 0; j < doc.pageItems.length; j++) {
                try {
                    if (estObjetVisible(doc.pageItems[j])) {
                        doc.pageItems[j].locked = false;
                    }
                } catch (e) {}
            }
        }

        // C. Nettoyage textes vides
        if (isTrue("cleanUp")) {
            etape = "Nettoyage des blocs texte vides";
            for (var tv = doc.textFrames.length - 1; tv >= 0; tv--) {
                try {
                    if (estObjetVisible(doc.textFrames[tv]) && doc.textFrames[tv].contents.replace(/\s+/g, "") === "") {
                        doc.textFrames[tv].remove();
                    }
                } catch (e) {}
            }
        }

        // D. Incorporation images liees
        if (isTrue("embed")) {
            etape = "Incorporation des images liees";
            for (var p = doc.placedItems.length - 1; p >= 0; p--) {
                try {
                    if (estObjetVisible(doc.placedItems[p])) {
                        doc.placedItems[p].embed();
                    }
                } catch (e) {
                    missingLinks++;
                }
            }
        }

        // E. Vectorisation textes
        if (isTrue("outlineText")) {
            etape = "Vectorisation des textes";
            for (var t = doc.textFrames.length - 1; t >= 0; t--) {
                try {
                    if (estObjetVisible(doc.textFrames[t]) && !doc.textFrames[t].locked) {
                        doc.textFrames[t].createOutline();
                    }
                } catch (e) {}
            }
        }

        // F. Aspect & Contours
        if (isTrue("expandStyle") || isTrue("outlineStroke")) {
            etape = "Decomposition aspect / contours";
            var protectedTexts = [];
            if (!isTrue("outlineText")) {
                for (var pt = 0; pt < doc.textFrames.length; pt++) {
                    if (estObjetVisible(doc.textFrames[pt]) && !doc.textFrames[pt].locked) {
                        try {
                            doc.textFrames[pt].locked = true;
                            protectedTexts.push(doc.textFrames[pt]);
                        } catch (e) {}
                    }
                }
            }
            try {
                doc.selection = null;
                app.executeMenuCommand("selectall");
                if (doc.selection && doc.selection.length > 0) {
                    if (isTrue("expandStyle")) {
                        try { app.executeMenuCommand("expandStyle"); } catch (e) {}
                    }
                    if (isTrue("outlineStroke")) {
                        try { app.executeMenuCommand("OffsetPath v22"); } catch (e) {}
                    }
                }
                doc.selection = null;
            } finally {
                for (var u = 0; u < protectedTexts.length; u++) {
                    try { protectedTexts[u].locked = false; } catch (e) {}
                }
            }
        }

        // G. Nettoyage points isoles
        if (isTrue("cleanUp")) {
            etape = "Nettoyage des points isoles";
            for (var pi = doc.pathItems.length - 1; pi >= 0; pi--) {
                try {
                    var item = doc.pathItems[pi];
                    if (estObjetVisible(item) && item.pathPoints.length <= 1 && !item.guides && item.parent.typename !== "CompoundPathItem") {
                        item.remove();
                    }
                } catch (e) {}
            }
        }

        // H. Fichier Maitre (_imp)
        var fichierMaitreAI = null;
        if (isTrue("saveMaster") && (isTrue("masterAI") || isTrue("masterPDF"))) {
            etape = "Enregistrement du Fichier Maitre";
            var suffixe       = nettoyerNomFichier(opt.masterSuffix || "_imp");
            var nomBaseMaitre = nettoyerNomFichier(nomBaseDoc) + suffixe;

            if (isTrue("masterAI")) {
                var nomMaitreAI = nomBaseMaitre + extensionDoc;
                fichierMaitreAI = new File(dossierParent.fsName + "/" + nomMaitreAI);
                if (extensionDoc === ".eps") {
                    if (fichierMaitreAI.exists) throw new Error("Fichier déjà présent : " + fichierMaitreAI.fsName);
                    doc.saveAs(fichierMaitreAI, new EPSSaveOptions());
                } else {
                    var masterAIOpts = new IllustratorSaveOptions();
                    masterAIOpts.saveMultipleArtboards = false;
                    if (fichierMaitreAI.exists) throw new Error("Fichier déjà présent : " + fichierMaitreAI.fsName);
                    doc.saveAs(fichierMaitreAI, masterAIOpts);
                }
                createdExports.push(fichierMaitreAI.fsName);
                didSaveAs = true;
                logs.push("- Fichier maitre : " + nomMaitreAI);
            }

            if (isTrue("masterPDF")) {
                
                var nomMaitrePDF     = nomBaseMaitre + ".pdf";
                var fichierMaitrePDF = new File(dossierParent.fsName + "/" + nomMaitrePDF);
                var optsMasterPDF    = creerOptionsPDF(isTrue("masterEdit"));
                if (fichierMaitrePDF.exists) throw new Error("Fichier déjà présent : " + fichierMaitrePDF.fsName);
                doc.saveAs(fichierMaitrePDF, optsMasterPDF);
                createdExports.push(fichierMaitrePDF.fsName);
                didSaveAs = true;
                
                logs.push("- PDF global : " + nomMaitrePDF);
            }
        }

        // I. Export individuel Plans de Travail
        var dossierExportAB = null;
        if (isTrue("exportAB") && (isTrue("abPDF") || isTrue("abAI"))) {
            etape = "Export individuel des plans de travail";
            var nomDossierPrint = nettoyerNomFichier(opt.folderName || (nomBaseDoc + "_print"));
            if (nomDossierPrint === "" || nomDossierPrint === "Plan") {
                nomDossierPrint = nettoyerNomFichier(nomBaseDoc) + "_print";
            }

            dossierExportAB = new Folder(dossierParent.fsName + "/" + nomDossierPrint);
            if (!dossierExportAB.exists && !dossierExportAB.create()) throw new Error("Impossible de créer le dossier d’export.");

            var dossierPDF = dossierExportAB;
            var dossierAI  = dossierExportAB;
            var splitFolders = isTrue("splitFolders") && isTrue("abPDF") && isTrue("abAI");

            if (splitFolders) {
                dossierPDF = new Folder(dossierExportAB.fsName + "/PDF");
                dossierAI  = new Folder(dossierExportAB.fsName + "/AI");
                if (!dossierPDF.exists && !dossierPDF.create()) throw new Error("Impossible de créer le dossier PDF.");
                if (!dossierAI.exists && !dossierAI.create()) throw new Error("Impossible de créer le dossier AI.");
            }

            var abIndices = [];
            if (opt.rangeMode !== "custom") {
                for (var a = 0; a < nbPlans; a++) { abIndices.push(a); }
            } else {
                abIndices = validatedRange || parseArtboardRange(opt.abRange, nbPlans);
            }

            if (abIndices.length === 0) {
                
                app.userInteractionLevel = originalInteraction;
                return phxJsonStringify({ ok: false, error: "Aucun plan de travail valide dans la plage indiquee." });
            }

            var namingMode   = parseInt(opt.namingMode || "0", 10);
            var cleanDocBase = nettoyerNomFichier(nomBaseDoc);
            var pdfCount = 0;
            var aiCount  = 0;

            var finalNames = [];
            var usedNames = {};
            for (var n = 0; n < abIndices.length; n++) {
                var abIdx   = abIndices[n];
                var abClean = nettoyerNomFichier(doc.artboards[abIdx].name);
                var numStr  = (abIdx + 1 < 10 ? "0" : "") + (abIdx + 1);
                var base    = abClean;
                if (namingMode === 1) { base = cleanDocBase + "_" + abClean; }
                else if (namingMode === 2) { base = numStr + "_" + abClean; }

                var uniqueBase = base;
                var dup = 2;
                while (usedNames[uniqueBase.toLowerCase()]) {
                    uniqueBase = base + "_" + dup;
                    dup++;
                }
                usedNames[uniqueBase.toLowerCase()] = true;
                finalNames.push(uniqueBase);
            }

            if (isTrue("abPDF")) {
                etape = "Export PDF individuel";
                
                var optsABPDF = creerOptionsPDF(false);
                for (var idxP = 0; idxP < abIndices.length; idxP++) {
                    optsABPDF.artboardRange = (abIndices[idxP] + 1).toString();
                    var destPDF = new File(dossierPDF.fsName + "/" + finalNames[idxP] + ".pdf");
                    if (destPDF.exists) throw new Error("Fichier déjà présent : " + destPDF.fsName);
                    doc.saveAs(destPDF, optsABPDF);
                    createdExports.push(destPDF.fsName);
                    didSaveAs = true;
                    pdfCount++;
                }
                
            }

            if (isTrue("abAI")) {
                etape = "Export .AI individuel";
                
                var optsABAI = new IllustratorSaveOptions();
                optsABAI.pdfCompatible   = true;
                optsABAI.compressed      = true;
                optsABAI.embedICCProfile = true;

                if (nbPlans === 1) {
                    optsABAI.saveMultipleArtboards = false;
                    var destSingleAI = new File(dossierAI.fsName + "/" + finalNames[0] + ".ai");
                    if (destSingleAI.exists) throw new Error("Fichier déjà présent : " + destSingleAI.fsName);
                    doc.saveAs(destSingleAI, optsABAI);
                    createdExports.push(destSingleAI.fsName);
                    didSaveAs = true;
                    aiCount++;
                } else {
                    tmpFolderToClean = new Folder(dossierAI.fsName + "/_tmp_ai_" + (new Date().getTime()));
                    if (tmpFolderToClean.exists || !tmpFolderToClean.create()) throw new Error("Impossible de créer le dossier temporaire.");
                    tmpCreated = true;
                    optsABAI.saveMultipleArtboards = true;
                    for (var idxA = 0; idxA < abIndices.length; idxA++) {
                        var tmpStem = "__TMP_MASTER_" + (idxA + 1) + "__";
                        var tmpMasterName = tmpStem + ".ai";
                        var tmpMasterFile = new File(tmpFolderToClean.fsName + "/" + tmpMasterName);
                        optsABAI.artboardRange = (abIndices[idxA] + 1).toString();
                        doc.saveAs(tmpMasterFile, optsABAI);
                        didSaveAs = true;

                        var tmpFiles = tmpFolderToClean.getFiles("*.ai");
                        var exportedABFile = null;
                        for (var f = 0; f < tmpFiles.length; f++) {
                            if (tmpFiles[f].name !== tmpMasterName && tmpFiles[f].name.indexOf(tmpStem) === 0) {
                                if (exportedABFile) throw new Error("Plusieurs AI générés pour un seul plan.");
                                exportedABFile = tmpFiles[f];
                            }
                        }
                        if (!exportedABFile && tmpMasterFile.exists) exportedABFile = tmpMasterFile;
                        if (!exportedABFile || !exportedABFile.exists) throw new Error("Aucun AI généré pour le plan " + (abIndices[idxA] + 1));
                        if (exportedABFile && exportedABFile.exists) {
                            var destAI = new File(dossierAI.fsName + "/" + finalNames[idxA] + ".ai");
                            if (destAI.exists) throw new Error("Fichier déjà présent : " + destAI.fsName);
                            if (!exportedABFile.copy(destAI.fsName)) throw new Error("Copie AI impossible : " + destAI.fsName);
                            createdExports.push(destAI.fsName);
                            aiCount++;
                        }
                    }
                }
            }

            if (pdfCount > 0) {
                logs.push("- " + pdfCount + " PDF individuel(s) dans /" + nomDossierPrint + (splitFolders ? "/PDF/" : "/"));
            }
            if (aiCount > 0) {
                logs.push("- " + aiCount + " fichier(s) .ai dans /" + nomDossierPrint + (splitFolders ? "/AI/" : "/"));
            }
        }

        // J. Reouverture propre
        etape = "Reouverture du document";
        
        if (isTrue("restoreOriginal")) {
            doc.close(SaveOptions.DONOTSAVECHANGES);
            app.open(fichierOriginal);
        } else if (fichierMaitreAI && fichierMaitreAI.exists) {
            doc.close(SaveOptions.DONOTSAVECHANGES);
            app.open(fichierMaitreAI);
        } else if (didSaveAs) {
            doc.close(SaveOptions.DONOTSAVECHANGES);
            app.open(fichierOriginal);
        }

        if (tmpCreated && tmpFolderToClean && tmpFolderToClean.exists) {
            var leftover = tmpFolderToClean.getFiles();
            for (var lf = 0; lf < leftover.length; lf++) {
                try { leftover[lf].remove(); } catch (e) {}
            }
            try { tmpFolderToClean.remove(); } catch (e) {}
        }

        app.userInteractionLevel = originalInteraction;

        if (isTrue("openFolder")) {
            if (dossierExportAB && dossierExportAB.exists) {
                dossierExportAB.execute();
            } else {
                dossierParent.execute();
            }
        }

        if (logs.length === 0) {
            logs.push("- Preparation du document effectuee.");
        }
        var summary = logs.join("\n");
        if (missingLinks > 0) {
            summary += "\n[ATTENTION] " + missingLinks + " lien(s) manquant(s) non incorpore(s).";
        }

        return phxJsonStringify({
            ok: true,
            summary: summary,
            missingLinks: missingLinks,
            deletedLayers: deletedLayersCount
        });

    } catch (e) {
        
        app.userInteractionLevel = originalInteraction;
        return phxJsonStringify({
            ok: false,
            error: "Erreur a l'etape [" + etape + "] : " + e.message + " (Ligne " + e.line + ")" +
                (createdExports.length ? "\nExports déjà créés :\n" + createdExports.join("\n") : "")
        });
    } finally {
        if (tmpCreated && tmpFolderToClean && tmpFolderToClean.exists) {
            try {
                var remaining = tmpFolderToClean.getFiles();
                for (var t = 0; t < remaining.length; t++) { try { remaining[t].remove(); } catch (ignore) {} }
                tmpFolderToClean.remove();
            } catch (ignoreCleanup) {}
        }
        app.userInteractionLevel = originalInteraction;
    }
}
