class OLSRegression {
    constructor() {
        this.beta = null;
        this.X = null;
        this.y = null;
        this.yHat = null;
        this.residuals = null;
        this.n = 0;
        this.k = 0;
        this.RSS = 0;
        this.TSS = 0;
        this.R2 = 0;
        this.R2Adj = 0;
        this.sigma2 = 0;
        this.standardErrors = null;
        this.tStats = null;
        this.pValues = null;
        this.confidenceIntervals = null;
    }

    fit(X, y) {
        try {
            this.X = X;
            this.y = y;
            this.n = X.length;
            this.k = X[0].length - 1; // -1 porque la primera columna es el intercepto

            // Convertir datos a matrices numéricas y manejar valores no numéricos
            const numX = X.map(row => row.map(val => {
                const num = Number(val);
                if (isNaN(num)) throw new Error(`Valor no numérico encontrado: ${val}`);
                return num;
            }));
            const numY = y.map(row => {
                const num = Number(row[0]);
                if (isNaN(num)) throw new Error(`Valor no numérico encontrado en y: ${row[0]}`);
                return [num];
            });

            // Calcular β = (X'X)^(-1)X'y
            const XT = math.transpose(numX);
            const XTX = math.multiply(XT, numX);
            const XTXInv = math.inv(XTX);
            const XTy = math.multiply(XT, numY);
            this.beta = math.multiply(XTXInv, XTy);

            console.log("Beta calculado:", this.beta);

            // Calcular valores ajustados ŷ = Xβ
            this.yHat = math.multiply(numX, this.beta);

            // Calcular residuos e = y - ŷ
            this.residuals = math.subtract(numY, this.yHat);

            // Calcular RSS = e'e
            this.RSS = math.sum(math.multiply(math.transpose(this.residuals), this.residuals));

            // Calcular TSS
            const yArray = numY.map(row => row[0]);
            const yMean = math.mean(yArray);
            this.TSS = math.sum(yArray.map(yi => Math.pow(yi - yMean, 2)));

            // Calcular R² y R² ajustado
            this.R2 = 1 - (this.RSS / this.TSS);
            this.R2Adj = 1 - ((1 - this.R2) * (this.n - 1) / (this.n - this.k - 1));

            // Calcular σ²
            this.sigma2 = this.RSS / (this.n - this.k - 1);

            // Calcular errores estándar
            const varMatrix = math.multiply(this.sigma2, XTXInv);
            const diag = math.diag(varMatrix);
            this.standardErrors = diag.map(x => Math.sqrt(x));

            // Calcular estadísticos t
            this.tStats = this.beta.map((b, i) => b[0] / this.standardErrors[i]);

            // Calcular p-valores
            this.pValues = this.tStats.map(t => {
                const tDist = new jStat.studentt(this.n - this.k - 1);
                return 2 * (1 - tDist.cdf(Math.abs(t)));
            });

            // Calcular intervalos de confianza al 95%
            const tCritical = jStat.studentt.inv(0.975, this.n - this.k - 1);
            this.confidenceIntervals = this.beta.map((b, i) => {
                const se = this.standardErrors[i];
                return {
                    lower: b[0] - tCritical * se,
                    upper: b[0] + tCritical * se
                };
            });

            // Calcular diagnósticos adicionales
            this.computeDiagnostics();

            return this;
        } catch (error) {
            console.error("Error en fit():", error);
            throw error;
        }
    }

    computeDiagnostics() {
        try {
            // Durbin-Watson
            const res = this.residuals.map(r => r[0]);
            let num = 0;
            for (let t = 1; t < res.length; t++) {
                const diff = res[t] - res[t - 1];
                num += diff * diff;
            }
            const denom = res.reduce((s, v) => s + v * v, 0);
            this.durbinWatson = denom === 0 ? 0 : num / denom;

            // Jarque-Bera
            const n = res.length;
            const meanRes = math.mean(res);
            const sdRes = jStat.stdev(res, true);
            const skew = sdRes === 0 ? 0 : (1 / n) * res.reduce((s, v) => s + Math.pow((v - meanRes) / sdRes, 3), 0);
            const kurt = sdRes === 0 ? 0 : (1 / n) * res.reduce((s, v) => s + Math.pow((v - meanRes) / sdRes, 4), 0) - 3;
            const JB = (n / 6) * (Math.pow(skew, 2) + (Math.pow(kurt, 2) / 4));
            const jbP = 1 - jStat.chisquare.cdf(JB, 2);
            this.jarqueBera = { stat: JB, pValue: jbP, skew, kurt };

            // Breusch-Pagan: regress squared residuals on X
            const e2 = res.map(v => [v * v]);
            const XT = math.transpose(this.X);
            const XTX = math.multiply(XT, this.X);
            const XTXInv = math.inv(XTX);
            const XTe2 = math.multiply(XT, e2);
            const betaBP = math.multiply(XTXInv, XTe2);
            const e2Hat = math.multiply(this.X, betaBP).map(r => r[0]);
            const e2Mean = math.mean(e2.map(r => r[0]));
            const ssr = e2Hat.reduce((s, v) => s + Math.pow(v - e2Mean, 2), 0);
            const tss = e2.reduce((s, r) => s + Math.pow(r[0] - e2Mean, 2), 0);
            const R2bp = tss === 0 ? 0 : ssr / tss;
            const LM = this.n * R2bp;
            const bpP = 1 - jStat.chisquare.cdf(LM, this.k);
            this.breuschPagan = { LM, pValue: bpP, R2: R2bp };

            // VIF for each predictor (exclude intercept at index 0)
            const vif = [];
            const fullX = this.X;
            const cols = fullX[0].length;
            for (let j = 1; j < cols; j++) {
                // build X_j matrix without column j
                const Xothers = fullX.map(row => row.filter((_, idx) => idx !== j));
                const xj = fullX.map(row => [row[j]]);
                const XT_o = math.transpose(Xothers);
                const XTX_o = math.multiply(XT_o, Xothers);
                const XTXInv_o = math.inv(XTX_o);
                const XTxj = math.multiply(XT_o, xj);
                const beta_j = math.multiply(XTXInv_o, XTxj);
                const xjHat = math.multiply(Xothers, beta_j).map(r => r[0]);
                const xjMean = math.mean(xj.map(r => r[0]));
                const ssr_j = xjHat.reduce((s, v) => s + Math.pow(v - xjMean, 2), 0);
                const tss_j = xj.reduce((s, r) => s + Math.pow(r[0] - xjMean, 2), 0);
                const R2j = tss_j === 0 ? 0 : ssr_j / tss_j;
                const vifj = R2j >= 1 ? Infinity : 1 / (1 - R2j);
                vif.push(vifj);
            }
            this.vif = vif;

        } catch (error) {
            console.error('Error computing diagnostics:', error);
            this.durbinWatson = 0;
            this.jarqueBera = { stat: 0, pValue: 1 };
            this.breuschPagan = { LM: 0, pValue: 1, R2: 0 };
            this.vif = [];
        }
    }

    getResults() {
        try {
            // Procesar y validar valores
            const processValue = (value) => {
                if (Array.isArray(value)) {
                    value = value[0];
                }
                const num = Number(value);
                return isNaN(num) || !isFinite(num) ? 0 : num;
            };

            // Asegurarse de que beta sea un array
            const betaArray = Array.isArray(this.beta) ? this.beta : [this.beta];

            return {
                coefficients: betaArray.map((b, i) => {
                    const beta = processValue(b);
                    const se = this.standardErrors ? processValue(this.standardErrors[i]) : 0;
                    const t = this.tStats ? processValue(this.tStats[i]) : 0;
                    const p = this.pValues ? processValue(this.pValues[i]) : 1;
                    const ci_low = this.confidenceIntervals ? processValue(this.confidenceIntervals[i].lower) : 0;
                    const ci_high = this.confidenceIntervals ? processValue(this.confidenceIntervals[i].upper) : 0;

                    return {
                        beta,
                        se,
                        t,
                        p,
                        ci_low,
                        ci_high,
                        significant: p < 0.05
                    };
                }),
                summary: {
                    n: this.n || 0,
                    k: this.k || 0,
                    RSS: isFinite(this.RSS) ? this.RSS : 0,
                    sigma2: isFinite(this.sigma2) ? this.sigma2 : 0,
                    R2: isFinite(this.R2) ? this.R2 : 0,
                    R2Adj: isFinite(this.R2Adj) ? this.R2Adj : 0
                },
                diagnostics: {
                    durbinWatson: isFinite(this.durbinWatson) ? this.durbinWatson : 0,
                    jarqueBera: this.jarqueBera || { stat: 0, pValue: 1 },
                    breuschPagan: this.breuschPagan || { LM: 0, pValue: 1, R2: 0 },
                    vif: Array.isArray(this.vif) ? this.vif : []
                },
                fitted: this.yHat,
                residuals: this.residuals,
                y: this.y
            };
        } catch (error) {
            console.error("Error al obtener resultados:", error);
            return {
                coefficients: [],
                summary: {
                    n: 0,
                    k: 0,
                    RSS: 0,
                    sigma2: 0,
                    R2: 0,
                    R2Adj: 0
                },
                fitted: [],
                residuals: [],
                y: []
            };
        }
    }
}