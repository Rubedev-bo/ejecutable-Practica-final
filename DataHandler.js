class DataHandler {
    constructor() {
        this.dataset = [];
        this.originalRows = 0;
        this.cleanedRows = 0;
        this.removedRows = 0;
    }

    async loadFile(file) {
        return new Promise((resolve, reject) => {
            Papa.parse(file, {
                header: true,
                dynamicTyping: true,
                complete: (results) => {
                    this.originalRows = results.data.length;
                    this.cleanData(results.data);
                    resolve({
                        data: this.dataset,
                        stats: {
                            originalRows: this.originalRows,
                            cleanedRows: this.cleanedRows,
                            removedRows: this.removedRows
                        }
                    });
                },
                error: (error) => reject(error)
            });
        });
    }

    cleanData(data) {
        this.dataset = data.filter(row => {
            return Object.values(row).every(v => v !== null && v !== "" && !isNaN(v));
        });
        this.cleanedRows = this.dataset.length;
        this.removedRows = this.originalRows - this.cleanedRows;
    }

    getPreview(n = 5) {
        return this.dataset.slice(0, n);
    }

    descriptiveStats() {
        if (!this.dataset.length) return {};
        const cols = Object.keys(this.dataset[0]);
        const stats = {};

        for (const col of cols) {
            const values = this.dataset.map(r => parseFloat(r[col])).filter(v => !isNaN(v));
            if (!values.length) continue;
            const mean = jStat.mean(values);
            const variance = jStat.variance(values, true);
            const min = Math.min(...values);
            const max = Math.max(...values);
            const q1 = jStat.percentile(values, 0.25);
            const q2 = jStat.median(values);
            const q3 = jStat.percentile(values, 0.75);

            stats[col] = {
                mean,
                variance,
                min,
                max,
                q1,
                q2,
                q3,
                count: values.length
            };
        }

        return stats;
    }

    imputeMissing(method = 'drop') {
        if (method === 'drop') {
            this.dataset = this.dataset.filter(row => Object.values(row).every(v => v !== null && v !== "" && !isNaN(v)));
        } else if (method === 'mean') {
            const cols = Object.keys(this.dataset[0] || {});
            const colMeans = {};
            for (const col of cols) {
                const vals = this.dataset.map(r => parseFloat(r[col])).filter(v => !isNaN(v));
                colMeans[col] = vals.length ? jStat.mean(vals) : 0;
            }
            this.dataset = this.dataset.map(row => {
                const newRow = { ...row };
                for (const c of cols) {
                    if (newRow[c] === null || newRow[c] === "" || isNaN(parseFloat(newRow[c]))) {
                        newRow[c] = colMeans[c];
                    }
                }
                return newRow;
            });
        }

        this.cleanedRows = this.dataset.length;
        this.removedRows = this.originalRows - this.cleanedRows;
    }

    detectOutliers(zThreshold = 3) {
        if (!this.dataset.length) return [];
        const cols = Object.keys(this.dataset[0]);
        const outlierInfo = {};

        for (const col of cols) {
            const vals = this.dataset.map(r => parseFloat(r[col])).filter(v => !isNaN(v));
            const mean = jStat.mean(vals);
            const sd = jStat.stdev(vals, true);
            const outliers = [];
            vals.forEach((v, i) => {
                const z = sd === 0 ? 0 : (v - mean) / sd;
                if (Math.abs(z) > zThreshold) outliers.push({ index: i, value: v, z });
            });
            outlierInfo[col] = outliers;
        }

        return outlierInfo;
    }

    getVariables(yName, xNames) {
        // Validar que todas las variables existan
        const allVars = [yName, ...xNames];
        for (const varName of allVars) {
            if (!this.dataset[0].hasOwnProperty(varName)) {
                throw new Error(`Variable no encontrada: ${varName}`);
            }
        }

        // Convertir y validar los datos
        const y = this.dataset.map(row => {
            const val = parseFloat(row[yName]);
            if (isNaN(val)) throw new Error(`Valor no numérico en ${yName}: ${row[yName]}`);
            return [val];
        });

        const X = this.dataset.map(row => {
            const xVals = xNames.map(k => {
                const val = parseFloat(row[k]);
                if (isNaN(val)) throw new Error(`Valor no numérico en ${k}: ${row[k]}`);
                return val;
            });
            return [1, ...xVals]; // Añadir el intercepto
        });

        console.log("Variables procesadas:", {
            y: y.slice(0, 5),
            X: X.slice(0, 5),
            yName,
            xNames
        });

        return { X, y };
    }

    getColumnNames() {
        return Object.keys(this.dataset[0] || {});
    }
}