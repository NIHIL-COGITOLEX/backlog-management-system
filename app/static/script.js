const container = document.getElementById('spreadsheet');

const cellStyles = {};

let copiedStyle = null;

function getCellKey(row, col) {
    return `${row}-${col}`;
}

const hot = new Handsontable(container, {

    data: [
        [
            "2026-05",
            "Ankit Sharma",
            "Abhishek Gupta",
            "Vashi",
            1500000,
            3670156,
            500000,
            5000
        ]
    ],

    colHeaders: [
        "Month",
        "Employee",
        "Team Leader",
        "Branch",
        "Target",
        "Previous Backlog",
        "Disbursed",
        "Cashback"
    ],

    columns: [
        { type: 'text' }, // month
        { type: 'text' }, // employee
        { type: 'text' }, // team leader
        { type: 'text' }, // branch
        { type: 'numeric' },
        { type: 'numeric' },
        { type: 'numeric' },
        { type: 'numeric' }
    ],

    rowHeaders: true,

    minSpareRows: 10,

    stretchH: 'all',

    width: container.offsetWidth,

    height: 420,

    manualColumnResize: true,

    manualRowResize: true,

    columnSorting: true,

    dropdownMenu: true,

    filters: true,

    contextMenu: {

        items: {

            makeRed: {

                name: 'Red Text',

                callback() {

                    const selected = hot.getSelectedLast();

                    for (let row = selected[0]; row <= selected[2]; row++) {

                        for (let col = selected[1]; col <= selected[3]; col++) {

                            const key = getCellKey(row, col);

                            if (!cellStyles[key]) {
                                cellStyles[key] = {};
                            }

                            cellStyles[key].color = '#ff1e2d';
                        }
                    }

                    hot.render();
                }
            },

            makeWhite: {

                name: 'White Text',

                callback() {

                    const selected = hot.getSelectedLast();

                    for (let row = selected[0]; row <= selected[2]; row++) {

                        for (let col = selected[1]; col <= selected[3]; col++) {

                            const key = getCellKey(row, col);

                            if (!cellStyles[key]) {
                                cellStyles[key] = {};
                            }

                            cellStyles[key].color = '#ffffff';
                        }
                    }

                    hot.render();
                }
            },

            blackCell: {

                name: 'Black Cell',

                callback() {

                    const selected = hot.getSelectedLast();

                    for (let row = selected[0]; row <= selected[2]; row++) {

                        for (let col = selected[1]; col <= selected[3]; col++) {

                            const key = getCellKey(row, col);

                            if (!cellStyles[key]) {
                                cellStyles[key] = {};
                            }

                            cellStyles[key].background = '#0b0b0b';
                        }
                    }

                    hot.render();
                }
            },

            redCell: {

                name: 'Red Cell',

                callback() {

                    const selected = hot.getSelectedLast();

                    for (let row = selected[0]; row <= selected[2]; row++) {

                        for (let col = selected[1]; col <= selected[3]; col++) {

                            const key = getCellKey(row, col);

                            if (!cellStyles[key]) {
                                cellStyles[key] = {};
                            }

                            cellStyles[key].background = '#3a0006';
                        }
                    }

                    hot.render();
                }
            },

            copyFormat: {

                name: 'Copy Format',

                callback() {

                    const selected = hot.getSelectedLast();

                    const key = getCellKey(selected[0], selected[1]);

                    copiedStyle = { ...cellStyles[key] };
                }
            },

            pasteFormat: {

                name: 'Paste Format',

                callback() {

                    if (!copiedStyle) return;

                    const selected = hot.getSelectedLast();

                    for (let row = selected[0]; row <= selected[2]; row++) {

                        for (let col = selected[1]; col <= selected[3]; col++) {

                            const key = getCellKey(row, col);

                            cellStyles[key] = { ...copiedStyle };
                        }
                    }

                    hot.render();
                }
            }
        }
    },

    cells(row, col) {

        const cellProperties = {};

        cellProperties.renderer = function (
            instance,
            td,
            row,
            col,
            prop,
            value,
            cellProperties
        ) {

            Handsontable.renderers.TextRenderer.apply(
                this,
                arguments
            );

            const key = getCellKey(row, col);

            if (cellStyles[key]) {

                if (cellStyles[key].background) {

                    td.style.setProperty(
                        'background',
                        cellStyles[key].background,
                        'important'
                    );
                }

                if (cellStyles[key].color) {

                    td.style.setProperty(
                        'color',
                        cellStyles[key].color,
                        'important'
                    );
                }
            }
        };

        return cellProperties;
    },

    licenseKey: 'non-commercial-and-evaluation'
});

document.getElementById("exportBtn")
    .addEventListener("click", async () => {

        window.location.href =
            "/export-reports";
    });

document.getElementById("calculateBtn")
    .addEventListener("click", async () => {

        const data = hot.getData();

        const formattedData = data
            .filter(row => row[1])
            .map(row => ({
                month: row[0],
                employee_name: row[1],
                team_leader: row[2],
                branch: row[3],
                target: row[4] || 0,
                prev_backlog: row[5] || 0,
                disbursed: row[6] || 0,
                cashback: row[7] || 0
            }));

        try {

            const response = await fetch("/calculate", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(formattedData)
            });

            const results = await response.json();

            const tbody = document.querySelector("#resultsTable tbody");

            tbody.innerHTML = "";

            results.forEach(emp => {

                tbody.innerHTML += `
                <tr>
                    <td>${emp.month}</td>
                    <td>${emp.employee_name}</td>
                    <td>${emp.team_leader}</td>
                    <td>${emp.branch}</td>
                    <td>${Number(emp.effective_disbursed || 0).toLocaleString()}</td>
                    <td>${Number(emp.new_backlog || 0).toLocaleString()}</td>
                </tr>
`;
            });

        } catch (error) {

            console.error(error);

            alert("Error calculating backlog");
        }

    });

window.addEventListener('resize', () => {

    hot.updateSettings({
        width: container.offsetWidth
    });

    hot.render();
});

document.getElementById("saveBtn")
    .addEventListener("click", async () => {

        const data = hot.getData();

        const formattedData = [];

        for (let i = 0; i < data.length; i++) {

            const row = data[i];

            if (!row[1]) {
                continue;
            }

            if (
                !row[0] ||
                !row[1] ||
                !row[2] ||
                !row[3]
            ) {

                alert(
                    `Row ${i + 1}: Month, Employee, Team Leader and Branch are required`
                );

                return;
            }

            if (
                row[4] === null ||
                row[5] === null ||
                row[6] === null ||
                row[7] === null
            ) {

                alert(
                    `Row ${i + 1}: Numeric fields cannot be empty`
                );

                return;
            }

            formattedData.push({

                month: row[0],

                employee_name: row[1],

                team_leader: row[2],

                branch: row[3],

                target: Number(row[4]),

                prev_backlog: Number(row[5]),

                disbursed: Number(row[6]),

                cashback: Number(row[7])
            });
        }

        if (formattedData.length === 0) {

            alert("No valid rows found");

            return;
        }

        try {

            const response = await fetch("/save-report", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(formattedData)
            });

            const result = await response.json();

            if (result.error) {

                alert(result.error);

                return;
            }

            alert(result.message);

        } catch (error) {

            console.error(error);

            alert("Failed to save report");
        }

    });

async function loadDashboardStats() {

    try {

        const response = await fetch("/get-reports");

        const data = await response.json();

        const employees =
            new Set(data.map(x => x.employee_name));

        const branches =
            new Set(data.map(x => x.branch));

        const leaders =
            new Set(data.map(x => x.team_leader));

        let totalBacklog = 0;

        data.forEach(item => {

            totalBacklog += item.new_backlog;
        });

        document.getElementById(
            "totalEmployees"
        ).innerText = employees.size;

        document.getElementById(
            "totalBranches"
        ).innerText = branches.size;

        document.getElementById(
            "totalTeams"
        ).innerText = leaders.size;

        document.getElementById(
            "totalBacklog"
        ).innerText =
            "₹ " +
            Number(totalBacklog)
                .toLocaleString();

    } catch (error) {

        console.error(error);
    }
}

loadDashboardStats();