"use strict";
/*
 * Copyright 2024 SpinalCom - www.spinalcom.com
 *
 * This file is part of SpinalCore.
 *
 * Please read all of the following terms and conditions
 * of the Software license Agreement ("Agreement")
 * carefully.
 *
 * This Agreement is a legally binding contract between
 * the Licensee (as defined below) and SpinalCom that
 * sets forth the terms and conditions that govern your
 * use of the Program. By installing and/or using the
 * Program, you agree to abide by all the terms and
 * conditions stated or referenced herein.
 *
 * If you do not agree to abide by these terms and
 * conditions, do not demonstrate your acceptance and do
 * not install or use the Program.
 * You should have received a copy of the license along
 * with this file. If not, see
 * <http://resources.spinalcom.com/licenses.pdf>.
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SpinalApsDownloadDerivative = void 0;
const axios_1 = __importDefault(require("axios"));
const path = __importStar(require("path"));
const fse = __importStar(require("fs-extra"));
const autodesk_sdkmanager_1 = require("@aps_sdk/autodesk-sdkmanager");
const model_derivative_1 = require("@aps_sdk/model-derivative");
const authentication_1 = require("@aps_sdk/authentication");
const p_queue_1 = __importDefault(require("p-queue"));
const SpinalApsManager_1 = require("./SpinalApsManager");
const Zip = require("adm-zip");
class SpinalApsDownloadDerivative {
    // #region contructor
    constructor(bucketKey) {
        this.bucketKey = bucketKey;
        this.sdkManager = autodesk_sdkmanager_1.SdkManagerBuilder.create().build();
        this.modelDerivativeClient = new model_derivative_1.ModelDerivativeClient({ sdkManager: this.sdkManager });
    }
    // #endregion
    // #region run
    run(urn, options) {
        const context = {
            log: options?.log || ((message) => { }),
            outputDir: options?.outputDir || `viewerForgeFiles/${this.bucketKey}`,
            failOnMissingAssets: !!options?.failOnMissingAssets,
        };
        return this._download(urn, context);
    }
    ;
    // #endregion
    // #region download
    async _download(urn, context) {
        context.log(`Downloading derivative ${urn}`);
        const accessToken = await SpinalApsManager_1.spinalApsManager.getToken([authentication_1.Scopes.ViewablesRead]);
        const manifest = await this.modelDerivativeClient.getManifest(urn, {
            accessToken,
            region: model_derivative_1.Region.Emea
        });
        this.debug_output_to_file(manifest, 'manifest.json');
        const urnDir = path.join(context.outputDir || '.', 'resources');
        const viewables = [];
        const { aec, 
        // thumbnailDerivatives,
        // f2dDerivatives,
        svfDerivatives } = this._collectDerivatives(manifest);
        this.debug_output_to_file(aec, 'aec.json');
        // this.debug_output_to_file(thumbnailDerivatives, 'thumbnailDerivatives.json');
        // this.debug_output_to_file(f2dDerivatives, 'f2dDerivatives.json');
        this.debug_output_to_file(svfDerivatives, 'svfDerivatives.json');
        const aecPath = await this._dlAec(aec, context, urn);
        await this._dlSvfDerivatives(svfDerivatives, context, urnDir, urn, viewables);
        return {
            viewables,
            aecPath,
        };
    }
    // #endregion
    debug_output_to_file(output, fileName) {
        fse.ensureDirSync('debug');
        fse.writeFileSync(path.resolve('debug', fileName), JSON.stringify(output, null, 2));
    }
    // #region collectDerivatives
    _collectDerivatives(manifest) {
        let aec;
        const svfDerivatives = [];
        // const thumbnailDerivatives: SVFManifestResources[] = [];
        // const f2dDerivatives: ManifestResources[] = [];
        function collectDerivativesRec(derivative) {
            if (derivative.type === 'resource' && derivative.role === 'graphics') {
                if (derivative.mime === 'application/autodesk-svf')
                    svfDerivatives.push(derivative);
                // else if ((derivative as any).mime === 'application/autodesk-f2d')
                //   f2dDerivatives.push(derivative as any);
            }
            else if (derivative.role === 'Autodesk.AEC.ModelData')
                aec = derivative;
            // else if (derivative.role === 'thumbnail') thumbnailDerivatives.push(derivative as any);
            if (derivative.children) {
                for (const child of derivative.children) {
                    collectDerivativesRec(child);
                }
            }
        }
        for (const derivative of manifest.derivatives) {
            if (derivative.children) {
                for (const child of derivative.children) {
                    collectDerivativesRec(child);
                }
            }
        }
        return {
            aec,
            // thumbnailDerivatives,
            // f2dDerivatives,
            svfDerivatives
        };
    }
    // #endregion
    // #region dlSvfDerivatives
    async _dlSvfDerivatives(svfDerivatives, context, urnDir, urn, viewables) {
        const queue = new p_queue_1.default({ concurrency: 5 });
        for (let idxDeriv = 0; idxDeriv < svfDerivatives.length; idxDeriv++) {
            const svfDerivative = svfDerivatives[idxDeriv];
            const guid = svfDerivative.guid;
            const derivativeUrn = svfDerivative.urn;
            const fileName = path.basename(derivativeUrn);
            context.log(`Downloading viewable ${guid}`);
            const outputDir = path.join(urnDir, guid);
            fse.ensureDirSync(outputDir);
            const svf = await this._dlDerivativeFile(urn, encodeURI(derivativeUrn));
            const outputPath = path.join(outputDir, fileName);
            fse.writeFileSync(outputPath, new Uint8Array(svf));
            viewables.push({
                path: path.resolve('/html', outputDir, fileName),
                name: fileName,
            });
            const manifest = this.getSvfManifest(svf);
            for (let idxAsset = 0; idxAsset < manifest.assets.length; idxAsset++) {
                queue.add(this._dlDerivativeAssest.bind(this, urn, manifest.assets[idxAsset], context, idxDeriv, svfDerivatives, idxAsset, manifest, outputDir));
            }
        }
        await queue.onIdle();
    }
    //#endregion
    getSvfManifest(svfBuffer) {
        const zip = new Zip(Buffer.from(svfBuffer));
        const manifestEntry = zip.getEntry('manifest.json');
        const manifest = JSON.parse(manifestEntry.getData().toString());
        return manifest;
    }
    // #region dlDerivativeAssest
    async _dlDerivativeAssest(urn, asset, context, idxDeriv, svfDerivatives, idxAsset, manifest, outputDir) {
        if (!asset.URI.startsWith('embed:')) {
            const svfDerivative = svfDerivatives[idxDeriv];
            const svfUrn = svfDerivative.urn;
            context.log(`viewable ${idxDeriv + 1}/${svfDerivatives.length} - Downloading asset ${idxAsset + 1}/${manifest.assets.length} ${asset.URI}`);
            try {
                // const assetData = await reader.getAsset(asset.URI);
                const assetPath = path.join(outputDir, asset.URI);
                const baseUri = svfUrn.slice(0, svfUrn.lastIndexOf('/'));
                const assetFolder = path.dirname(assetPath);
                const encodedUrn = encodeURI(path.normalize(path.join(baseUri, asset.URI)));
                const assetData = await this._dlDerivativeFile(urn, encodedUrn, false);
                fse.ensureDirSync(assetFolder);
                fse.writeFileSync(assetPath, Buffer.from(assetData));
            }
            catch (err) {
                if (context.failOnMissingAssets) {
                    throw err;
                }
                else {
                    context.log(`Could not download asset ${asset.URI}`);
                }
            }
        }
        else {
            context.log(`viewable ${idxDeriv + 1}/${svfDerivatives.length} - Downloading asset ${idxAsset + 1}/${manifest.assets.length} ${asset.URI} SKIP`);
        }
    }
    // #endregion
    // #region dlAec
    async _dlAec(aec, context, urn) {
        if (aec) {
            fse.ensureDirSync(context.outputDir);
            const urnDeriv = aec.urn;
            const aecData = await this._dlDerivativeFile(urn, encodeURI(urnDeriv), true);
            const outputPath = path.join(context.outputDir, 'AECModelData.json');
            fse.writeFileSync(outputPath, new Uint8Array(aecData));
            return `/html/${outputPath}`;
        }
    }
    // #endregion
    // #region dlDerivativeFile
    async _dlDerivativeFile(urn, derivativeUrn, decompress = false) {
        const accessToken = await SpinalApsManager_1.spinalApsManager.getToken([authentication_1.Scopes.ViewablesRead]);
        try {
            const downloadInfo = await this.modelDerivativeClient.getDerivativeUrl(derivativeUrn, urn, {
                accessToken,
                region: model_derivative_1.Region.Emea
            });
            const response = await axios_1.default.get(downloadInfo.url, { responseType: 'arraybuffer', decompress });
            return response.data;
        }
        catch (error) {
            console.log('accessToken', accessToken);
            console.log('derivativeUrn', derivativeUrn);
            console.log('urn', urn);
            throw new Error(`Failed to download derivative ${derivativeUrn}: ${error}`);
        }
    }
}
exports.SpinalApsDownloadDerivative = SpinalApsDownloadDerivative;
//# sourceMappingURL=SpinalApsDownloadDerivative.js.map