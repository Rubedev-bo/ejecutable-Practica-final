class App {
    constructor() {
        this.dataHandler = new DataHandler();
        this.olsRegression = new OLSRegression();
        this.resultsDisplay = new ResultsDisplay();
        this.init();
        this.setupThemeSwitch();
    }

    setupThemeSwitch() {
        const themeSwitch = document.getElementById('themeSwitch');
        if (themeSwitch) {
            themeSwitch.addEventListener('click', () => {
                const html = document.documentElement;
                const currentTheme = html.getAttribute('data-theme');
                const newTheme = currentTheme === 'light' ? 'dark' : 'light';
                html.setAttribute('data-theme', newTheme);
                localStorage.setItem('theme', newTheme);
                
                // Actualizar gráficos si existen
                if (this.lastResults) {
                    this.resultsDisplay.createPlots(
                        this.lastResults.y,
                        this.lastResults.fitted,
                        this.lastResults.residuals
                    );
                }
            });
        }
    }

    init() {
        this.resultsDisplay.displayFormulas();
        this.setupEventListeners();
        
        // Aplicar tema guardado
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
    }

    setupEventListeners() {
        const fileInput = document.getElementById('fileInput');
        const runButton = document.getElementById('runAnalysis');
        const previewBtn = document.getElementById('previewBtn');
        const statsBtn = document.getElementById('statsBtn');
        const imputeBtn = document.getElementById('imputeBtn');
        const imputeSelect = document.getElementById('imputeSelect');

        fileInput.addEventListener('change', (e) => this.handleFileUpload(e));
        runButton.addEventListener('click', () => this.runAnalysis());

        if (previewBtn) previewBtn.addEventListener('click', () => this.showPreview());
        if (statsBtn) statsBtn.addEventListener('click', () => this.showStats());
        if (imputeBtn) imputeBtn.addEventListener('click', () => {
            const method = imputeSelect.value;
            this.dataHandler.imputeMissing(method);
            alert('Limpieza aplicada: ' + method);
        });
    }

    async handleFileUpload(e) {
        const file = e.target.files[0];
        try {
            const result = await this.dataHandler.loadFile(file);
            alert(`Archivo cargado: ${result.stats.cleanedRows} filas válidas de ${result.stats.originalRows}`);
        } catch (error) {
            alert('Error al cargar el archivo: ' + error.message);
        }
    }

    async runAnalysis() {
        const yName = document.getElementById('yName').value.trim();
        const xNames = document.getElementById('xNames').value.split(',').map(x => x.trim());

        if (!this.validateInputs(yName, xNames)) {
            return;
        }

        try {
            // Obtener datos preparados
            const { X, y } = this.dataHandler.getVariables(yName, xNames);
            
            console.log("Datos de entrada:", { X, y, yName, xNames });

            // Ejecutar regresión
            const results = this.olsRegression.fit(X, y).getResults();
            this.lastResults = results; // Guardar para actualización de tema

            console.log("Resultados de la regresión:", results);

            // Mostrar resultados
            this.resultsDisplay.displayMatrices(X, y, this.olsRegression.beta);
            this.resultsDisplay.createCoefficientsTable(results, xNames);
            this.resultsDisplay.displaySummary(results, {
                originalRows: this.dataHandler.originalRows,
                cleanedRows: this.dataHandler.cleanedRows,
                removedRows: this.dataHandler.removedRows
            });
            this.resultsDisplay.createPlots(y, results.fitted, results.residuals, xNames, { sigma2: results.summary.sigma2 }, X);

        } catch (error) {
            alert('Error en el análisis: ' + error.message);
        }
    }

    showPreview() {
        try {
            const preview = this.dataHandler.getPreview(10);
            const container = document.getElementById('previewContainer');
            if (!container) return;
            container.innerHTML = '<h4>Vista previa (primeras filas)</h4>' + '<pre>' + JSON.stringify(preview, null, 2) + '</pre>';
        } catch (e) {
            alert('Error al mostrar vista previa: ' + e.message);
        }
    }

    showStats() {
        try {
            const stats = this.dataHandler.descriptiveStats();
            const container = document.getElementById('previewContainer');
            container.innerHTML = '<h4>Estadísticas descriptivas</h4>' + '<pre>' + JSON.stringify(stats, null, 2) + '</pre>';
        } catch (e) {
            alert('Error al mostrar estadísticas: ' + e.message);
        }
    }

    validateInputs(yName, xNames) {
        if (!this.dataHandler.dataset.length) {
            alert('Por favor, cargue un archivo CSV primero.');
            return false;
        }

        if (!yName) {
            alert('Por favor, especifique la variable dependiente.');
            return false;
        }

        if (!xNames.length || xNames[0] === '') {
            alert('Por favor, especifique al menos una variable independiente.');
            return false;
        }

        const columns = this.dataHandler.getColumnNames();
        const allVariables = [yName, ...xNames];

        for (const variable of allVariables) {
            if (!columns.includes(variable)) {
                alert(`La variable "${variable}" no existe en el conjunto de datos.`);
                return false;
            }
        }

        return true;
    }
}

// Inicializar la aplicación
// Función para manejar el cambio de tema
function setupThemeSwitch() {
    const themeSwitch = document.getElementById('themeSwitch');
    const html = document.documentElement;

    themeSwitch.addEventListener('click', () => {
        const currentTheme = html.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        html.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    });

    // Aplicar tema guardado
    const savedTheme = localStorage.getItem('theme') || 'light';
    html.setAttribute('data-theme', savedTheme);
}

document.addEventListener('DOMContentLoaded', () => {
    setupThemeSwitch();
    new App();
});