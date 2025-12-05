class ResultsDisplay {
    constructor() {
        this.formulasDiv = document.getElementById('formulasContent');
        this.matricesDiv = document.getElementById('matricesContent');
        this.coefficientsDiv = document.getElementById('coefficientsTable');
        this.summaryDiv = document.getElementById('modelSummary');
    }

    displayFormulas() {
        const formulas = `
            <div class="formula-container">
                <p>β = (X'X)⁻¹X'y</p>
                <p>ŷ = Xβ</p>
                <p>e = y - ŷ</p>
                <p>RSS = e'e</p>
                <p>σ² = RSS/(n-k)</p>
                <p>SE(β) = √diag(σ²(X'X)⁻¹)</p>
                <p>t = β/SE(β)</p>
                <p>R² = 1 - RSS/TSS</p>
                <p>R²_adj = 1 - (1-R²)(n-1)/(n-k-1)</p>
            </div>
        `;
        this.formulasDiv.innerHTML = formulas;
    }

    displayMatrices(X, y, beta) {
        const formatMatrix = (matrix, name, type = 'matrix') => {
            let formattedContent;
            if (type === 'matrix') {
                formattedContent = math.matrix(matrix).toArray().map(row => 
                    row.map(val => val.toFixed(4)).join('  ')
                ).join('\n');
            } else {
                formattedContent = math.matrix(matrix).toArray().map(val => 
                    Array.isArray(val) ? val[0].toFixed(4) : val.toFixed(4)
                ).join('\n');
            }

            return `
                <div class="matrix">
                    <h3>${name}</h3>
                    <pre>${formattedContent}</pre>
                </div>
            `;
        };

        this.matricesDiv.innerHTML = `
            <div class="matrix-container">
                ${formatMatrix(X, 'Matriz X', 'matrix')}
                ${formatMatrix(y, 'Vector y', 'vector')}
                ${formatMatrix(beta, 'Vector β', 'vector')}
            </div>
        `;
    }

    createCoefficientsTable(results, xNames) {
        const variables = ['Intercepto', ...xNames];
        const table = document.createElement('table');
        table.innerHTML = `
            <thead>
                <tr>
                    <th>Variable</th>
                    <th>β</th>
                    <th>SE</th>
                    <th>t</th>
                    <th>p</th>
                    <th>VIF</th>
                    <th>IC95% bajo</th>
                    <th>IC95% alto</th>
                    <th>Significativo</th>
                </tr>
            </thead>
            <tbody>
                ${results.coefficients.map((coef, i) => `
                    <tr>
                        <td>${variables[i]}</td>
                        <td>${coef.beta.toFixed(4)}</td>
                        <td>${coef.se.toFixed(4)}</td>
                        <td>${coef.t.toFixed(4)}</td>
                        <td>${coef.p.toFixed(4)}</td>
                        <td>${(results.diagnostics && results.diagnostics.vif && i>0) ? (results.diagnostics.vif[i-1] === Infinity ? '∞' : results.diagnostics.vif[i-1].toFixed(2)) : ''}</td>
                        <td>${coef.ci_low.toFixed(4)}</td>
                        <td>${coef.ci_high.toFixed(4)}</td>
                        <td>${coef.significant ? '✓' : '✗'}</td>
                    </tr>
                `).join('')}
            </tbody>
        `;
        this.coefficientsDiv.innerHTML = '';
        this.coefficientsDiv.appendChild(table);
    }

    displaySummary(results, dataStats) {
        this.summaryDiv.innerHTML = `
            <div class="summary-grid">
                <div class="summary-item">
                    <h4>Estadísticas del Modelo</h4>
                    <p>Observaciones (n): ${results.summary.n}</p>
                    <p>Variables (k): ${results.summary.k}</p>
                    <p>RSS: ${results.summary.RSS.toFixed(4)}</p>
                    <p>σ²: ${results.summary.sigma2.toFixed(4)}</p>
                    <p>R²: ${results.summary.R2.toFixed(4)}</p>
                    <p>R² ajustado: ${results.summary.R2Adj.toFixed(4)}</p>
                </div>
                <div class="summary-item">
                    <h4>Diagnósticos</h4>
                    <p>Durbin-Watson: ${results.diagnostics && results.diagnostics.durbinWatson ? results.diagnostics.durbinWatson.toFixed(4) : 'N/A'}</p>
                    <p>Jarque-Bera: ${results.diagnostics && results.diagnostics.jarqueBera ? results.diagnostics.jarqueBera.stat.toFixed(4) : 'N/A'}</p>
                    <p>p (JB): ${results.diagnostics && results.diagnostics.jarqueBera ? results.diagnostics.jarqueBera.pValue.toFixed(4) : 'N/A'}</p>
                    <p>Breusch-Pagan LM: ${results.diagnostics && results.diagnostics.breuschPagan ? results.diagnostics.breuschPagan.LM.toFixed(4) : 'N/A'}</p>
                    <p>p (BP): ${results.diagnostics && results.diagnostics.breuschPagan ? results.diagnostics.breuschPagan.pValue.toFixed(4) : 'N/A'}</p>
                </div>
                <div class="summary-item">
                    <h4>Estadísticas de Datos</h4>
                    <p>Filas originales: ${dataStats.originalRows}</p>
                    <p>Filas válidas: ${dataStats.cleanedRows}</p>
                    <p>Filas eliminadas: ${dataStats.removedRows}</p>
                </div>
            </div>
        `;
    }

    createPlots(y, yHat, residuals) {
        // backward compatibility
        const xNames = arguments[3] || [];
        const diagnostics = arguments[4] || {};
        const theme = document.documentElement.getAttribute('data-theme');
        const layoutConfig = {
            paper_bgcolor: theme === 'dark' ? '#1a1a1a' : '#ffffff',
            plot_bgcolor: theme === 'dark' ? '#2d2d2d' : '#f8f9fa',
            font: {
                color: theme === 'dark' ? '#e1e1e1' : '#2c3e50'
            },
            margin: { t: 50, r: 30, b: 50, l: 50 }
        };

        // Gráfico de residuos vs valores ajustados
        const residualPlot = {
            x: yHat.map(v => v[0]),
            y: residuals.map(v => v[0]),
            mode: 'markers',
            type: 'scatter',
            name: 'Residuos',
            marker: {
                color: '#3498db',
                size: 8
            }
        };

        Plotly.newPlot('residualsPlot', [residualPlot], {
            ...layoutConfig,
            title: 'Residuos vs Valores Ajustados',
            xaxis: { 
                title: 'Valores Ajustados',
                gridcolor: theme === 'dark' ? '#404040' : '#e1e1e1'
            },
            yaxis: { 
                title: 'Residuos',
                gridcolor: theme === 'dark' ? '#404040' : '#e1e1e1'
            }
        });

        // Gráfico de valores observados vs ajustados
        const fittedPlot = {
            x: y.map(v => v[0]),
            y: yHat.map(v => v[0]),
            mode: 'markers',
            type: 'scatter',
            name: 'Valores Ajustados',
            marker: {
                color: '#2ecc71',
                size: 8
            }
        };

        Plotly.newPlot('fittedPlot', [fittedPlot], {
            ...layoutConfig,
            title: 'Valores Observados vs Ajustados',
            xaxis: { 
                title: 'Observados',
                gridcolor: theme === 'dark' ? '#404040' : '#e1e1e1'
            },
            yaxis: { 
                title: 'Ajustados',
                gridcolor: theme === 'dark' ? '#404040' : '#e1e1e1'
            }
        });

        // Q-Q plot de residuos
        const sortedResiduals = residuals.map(v => v[0]).sort((a, b) => a - b);
        const n = sortedResiduals.length;
        const theoreticalQuantiles = Array.from({length: n}, (_, i) => 
            jStat.normal.inv((i + 0.5) / n, 0, 1));

        const qqPlot = {
            x: theoreticalQuantiles,
            y: sortedResiduals,
            mode: 'markers',
            type: 'scatter',
            name: 'Q-Q Plot',
            marker: {
                color: '#9b59b6',
                size: 8
            }
        };

        Plotly.newPlot('qqPlot', [qqPlot], {
            ...layoutConfig,
            title: 'Q-Q Plot de Residuos',
            xaxis: { 
                title: 'Cuantiles Teóricos',
                gridcolor: theme === 'dark' ? '#404040' : '#e1e1e1'
            },
            yaxis: { 
                title: 'Cuantiles de Residuos',
                gridcolor: theme === 'dark' ? '#404040' : '#e1e1e1'
            }
        });

        // Histograma de residuos
        const residualVals = residuals.map(v => v[0]);
        const histTrace = {
            x: residualVals,
            type: 'histogram',
            marker: { color: '#e74c3c' }
        };
        Plotly.newPlot('residualsHist', [histTrace], {
            ...layoutConfig,
            title: 'Histograma de Residuos',
            xaxis: { title: 'Residuos' }
        });

        // Residuals estandarizados vs ajustados
        const sigma = Math.sqrt(diagnostics && diagnostics.sigma2 ? diagnostics.sigma2 : (math.var(residualVals) || 1));
        const stdResiduals = residualVals.map(r => r / (sigma || 1));
        const stdPlot = {
            x: yHat.map(v => v[0]),
            y: stdResiduals,
            mode: 'markers',
            type: 'scatter',
            name: 'Residuos Estandarizados',
            marker: { color: '#f1c40f', size: 8 }
        };
        Plotly.newPlot('residualsPlot', [residualPlot, stdPlot], {
            ...layoutConfig,
            title: 'Residuos vs Valores Ajustados (con residuos estandarizados)',
            xaxis: { title: 'Valores Ajustados' },
            yaxis: { title: 'Residuos / Res. Estandar.' }
        });

        // Scatter X vs Y por cada variable independiente
        const xScatterContainer = document.getElementById('xScatterPlots');
        xScatterContainer.innerHTML = '';
        // gallery will contain the thumbnails
        const gallery = document.createElement('div');
        gallery.className = 'gallery';
        xScatterContainer.appendChild(gallery);

        const Xmatrix = arguments[5] || null;
        if (xNames && xNames.length) {
            xNames.forEach((xn, idx) => {
                const tempDivId = `xScatter_tmp_${idx}`;
                // temporary div for plotting and snapshot
                const tempDiv = document.createElement('div');
                tempDiv.id = tempDivId;
                tempDiv.style.width = '640px';
                tempDiv.style.height = '480px';
                tempDiv.style.position = 'absolute';
                tempDiv.style.left = '-9999px';
                document.body.appendChild(tempDiv);

                let xVals = [];
                if (Array.isArray(Xmatrix) && Xmatrix.length) {
                    xVals = Xmatrix.map(r => r[idx + 1]); // +1 because intercept is at 0
                }

                // decide if variable is categorical/grouped: few unique values or integer small range
                const rawX = xVals.slice();
                const uniq = Array.from(new Set(rawX.map(v => (v === null || v === undefined) ? v : v)));
                const isCategorical = uniq.length > 0 && uniq.length <= 10;

                let traces, plotLayout;
                if (isCategorical) {
                    // build box traces for each category (grouped plot)
                    traces = uniq.map(cat => {
                        const ys = [];
                        for (let i = 0; i < rawX.length; i++) {
                            if (rawX[i] === cat) ys.push(y[i][0]);
                        }
                        return { y: ys, name: String(cat), type: 'box' };
                    });
                    plotLayout = { ...layoutConfig, title: `Grouped: ${xn} vs Y (categorical)`, xaxis: { title: xn }, yaxis: { title: 'Y' }, boxmode: 'group', width: 640, height: 480 };
                } else {
                    traces = [{ x: rawX, y: y.map(v => v[0]), mode: 'markers', type: 'scatter', marker: { size: 6 } }];
                    plotLayout = { ...layoutConfig, title: `Scatter: ${xn} vs Y`, xaxis: { title: xn }, yaxis: { title: 'Y' }, width: 640, height: 480 };
                }

                // render interactive plot off-screen then convert to image
                Plotly.newPlot(tempDivId, traces, plotLayout).then(() => {
                    Plotly.toImage(tempDivId, { format: 'png', width: 420, height: 320 }).then((dataUrl) => {
                        const item = document.createElement('div');
                        item.className = 'gallery-item';
                        // make the last item larger
                        if (idx === xNames.length - 1) {
                            item.classList.add('gallery-item--large');
                        }
                        const img = document.createElement('img');
                        img.src = dataUrl;
                        img.alt = `Scatter: ${xn} vs Y`;
                        // if last, give larger display height as well
                        if (idx === xNames.length - 1) {
                            img.style.height = '320px';
                        }
                        item.appendChild(img);
                        gallery.appendChild(item);
                        // remove temp plot to free memory
                        setTimeout(() => {
                            const el = document.getElementById(tempDivId);
                            if (el) el.parentNode.removeChild(el);
                        }, 100);
                    }).catch(err => {
                        console.error('Error creating image for', xn, err);
                        // fallback: create a small placeholder
                        const item = document.createElement('div');
                        item.className = 'gallery-item';
                        item.innerText = `Scatter: ${xn}`;
                        gallery.appendChild(item);
                        const el = document.getElementById(tempDivId);
                        if (el) el.parentNode.removeChild(el);
                    });
                }).catch(err => {
                    console.error('Error drawing temp plot for', xn, err);
                    const el = document.getElementById(tempDivId);
                    if (el) el.parentNode.removeChild(el);
                });
            });
        }
    }

    _extractXcolumn(colIndex) {
        // Extract column values from last displayed matrices if possible
        try {
            // try to access the matrix content from the displayed HTML (fallback)
            const pre = document.querySelector('#matricesContent pre');
            if (!pre) return [];
            // This is best-effort; if not possible, return empty
            return [];
        } catch (e) {
            return [];
        }
    }
}