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
Object.defineProperty(exports, "__esModule", { value: true });
const path = require("path");
const SpinalApsManager_1 = require("./SpinalApsManager");
const fs_extra_1 = require("fs-extra");
const OUT_DIR = path.resolve(__dirname, '..', '..', 'tmp');
class SpinalApsUpload {
    // #region constructor
    constructor(bucketKey, filename) {
        this.bucketKey = bucketKey;
        this.filename = filename;
    }
    // #endregion
    // #region uploadToAps
    async uploadToAps() {
        console.log('Starting to upload the file [%s] to aps.', this.filename);
        const accessToken = await SpinalApsManager_1.spinalApsManager.getAuthAndCreateBucket(this.bucketKey);
        const filepath = path.resolve(OUT_DIR, this.filename);
        await SpinalApsManager_1.spinalApsManager.ossClient.uploadObject(this.bucketKey, this.filename, filepath, { accessToken });
        try {
            (0, fs_extra_1.unlinkSync)(filepath);
        }
        catch (e) {
            console.error(e);
        }
        console.log('Upload file [%s] to aps done.', this.filename);
    }
}
exports.default = SpinalApsUpload;
//# sourceMappingURL=SpinalApsUpload.js.map