"use strict";
/*
 * Copyright 2024 SpinalCom - www.spinalcom.com
 *
 * This file is part of SpinalCore.
 *
 * Please read all of the following terms and conditions
 * of the Free Software license Agreement ("Agreement")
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const loadModelPtr_1 = require("../utils/loadModelPtr");
const nodepath = require('path');
const fs_extra_1 = require("fs-extra");
const axios_1 = __importDefault(require("axios"));
const config_1 = require("../config");
const hubFileRequest_1 = require("../utils/hubFileRequest");
const OUT_DIR = nodepath.resolve(__dirname, '..', '..', 'tmp');
class SpinalGetFileFromHub {
    // #region constructor
    constructor(fileVersionModel, filename) {
        this.fileVersionModel = fileVersionModel;
        this.filename = filename;
    }
    // #endregion
    // #region downloadFile
    async downloadFile() {
        console.log(`Starting to Download the File : ${this.filename}`);
        (0, fs_extra_1.ensureDirSync)(OUT_DIR);
        const path = await (0, loadModelPtr_1.loadModelPtr)(this.fileVersionModel.ptr);
        const filePath = nodepath.resolve(OUT_DIR, this.filename);
        try {
            (0, fs_extra_1.unlinkSync)(filePath);
        }
        catch (error) { }
        let url;
        let headers = {};
        if (path.constructor.name === 'Path') {
            url = `${config_1.SPINALHUB_PROTOCOL}://${config_1.SPINALHUB_IP}`;
            if (config_1.SPINALHUB_PORT)
                url += `:${config_1.SPINALHUB_PORT}/sceen/_?u=${path._server_id}`;
            else
                url += `/sceen/_?u=${path._server_id}`;
            ({ url, headers } = (0, hubFileRequest_1.hubFileRequest)(path._server_id, url));
        }
        else {
            if (path.constructor.name === 'HttpPath') {
                url = `${path.host.get()}/file/${encodeURIComponent(path.httpRootPath.get())}/${encodeURIComponent(path.httpPath.get())}`;
            }
        }
        if (!url) {
            throw new Error('Error: Unable to get the file from SpinalHub');
        }
        await this.download(url, filePath, headers);
        return filePath;
    }
    // #endregion
    // #region download
    async download(url, dest, headers = {}) {
        try {
            (0, fs_extra_1.unlinkSync)(dest);
        }
        catch (error) { }
        const file = (0, fs_extra_1.createWriteStream)(dest);
        const res = await (0, axios_1.default)({
            method: 'get',
            url,
            headers,
            responseType: 'stream',
        });
        return new Promise((resolve, reject) => {
            res.data.pipe(file);
            let error = null;
            file.on('error', (err) => {
                error = err;
                file.close();
                try {
                    (0, fs_extra_1.unlinkSync)(dest);
                }
                catch (error) {
                    console.error('error on unlink');
                }
                reject(err);
            });
            file.on('close', () => {
                if (!error) {
                    resolve();
                }
            });
        });
    }
}
exports.default = SpinalGetFileFromHub;
//# sourceMappingURL=SpinalGetFileFromHub.js.map