
const leadForm = document.getElementById("leadForm");
const leadsList = document.getElementById("leadsList");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");

// Dashboard statistics
const totalLeads = document.getElementById("totalLeads");
const newLeads = document.getElementById("newLeads");
const contactedLeads = document.getElementById("contactedLeads");
const convertedLeads = document.getElementById("convertedLeads");

// 1. Display leads and update dashboard
async function loadLeads() {
    try {
        const response = await fetch("/api/leads", {
            credentials: "include"
        });

        if (!response.ok) {
            throw new Error("Unable to load leads");
        }

        const leads = await response.json();

        // Update dashboard statistics using all leads
        totalLeads.textContent = leads.length;

        newLeads.textContent =
            leads.filter(lead => lead.status === "new").length;

        contactedLeads.textContent =
            leads.filter(lead => lead.status === "contacted").length;

        convertedLeads.textContent =
            leads.filter(lead => lead.status === "converted").length;

        // Search and status filtering
        const searchText = searchInput.value.toLowerCase().trim();
        const selectedStatus = statusFilter.value;

        const filteredLeads = leads.filter(lead => {
            const matchesSearch =
                lead.name.toLowerCase().includes(searchText) ||
                lead.email.toLowerCase().includes(searchText);

            const matchesStatus =
                selectedStatus === "all" ||
                lead.status === selectedStatus;

            return matchesSearch && matchesStatus;
        });

        leadsList.innerHTML = "";

        filteredLeads.forEach(lead => {
            const row = document.createElement("tr");

            // Lead details
            [
                lead.id,
                lead.name,
                lead.email,
                lead.source || "-",
                lead.notes || "-",
                lead.follow_up_date
                    ? String(lead.follow_up_date).substring(0, 10)
                    : "-"
            ].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            // Status dropdown
            const statusCell = document.createElement("td");
            const select = document.createElement("select");

            ["new", "contacted", "converted"].forEach(status => {
                const option = document.createElement("option");
                option.value = status;
                option.textContent = status;
                select.appendChild(option);
            });

            select.value = lead.status;
            statusCell.appendChild(select);
            row.appendChild(statusCell);

            // Action buttons
            const actionCell = document.createElement("td");

            const updateButton = document.createElement("button");
            updateButton.textContent = "Update";

            updateButton.addEventListener("click", () => {
                updateLeadStatus(lead.id, select.value);
            });

            actionCell.appendChild(updateButton);

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.style.backgroundColor = "#e74c3c";
            deleteButton.style.marginLeft = "8px";

            deleteButton.addEventListener("click", () => {
                deleteLead(lead.id);
            });

            actionCell.appendChild(deleteButton);

            row.appendChild(actionCell);
            leadsList.appendChild(row);
        });

    } catch (error) {
        console.error("Error loading leads:", error);
        alert("Unable to load leads. Please log in again.");
    }
}

// 2. Add a new lead
leadForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const lead = {
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        source: document.getElementById("source").value.trim(),
        notes: document.getElementById("notes").value.trim(),
        follow_up_date: document.getElementById("follow_up_date").value || null
    };

    try {
        const response = await fetch("/api/leads", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify(lead)
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.error || "Unable to add lead");
            return;
        }

        alert("Lead added successfully!");
        leadForm.reset();
        await loadLeads();

    } catch (error) {
        alert("Server connection failed!");
        console.error(error);
    }
});

// 3. Update lead status
async function updateLeadStatus(id, status) {
    try {
        const response = await fetch(`/api/leads/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({ status })
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.error || "Update failed");
            return;
        }

        alert("Lead status updated successfully!");
        await loadLeads();

    } catch (error) {
        alert("Server connection failed!");
        console.error(error);
    }
}

// 4. Delete a lead
async function deleteLead(id) {
    if (!confirm("Are you sure you want to delete this lead?")) {
        return;
    }

    try {
        const response = await fetch(`/api/leads/${id}`, {
            method: "DELETE",
            credentials: "include"
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.error || "Delete failed");
            return;
        }

        alert("Lead deleted successfully!");
        await loadLeads();

    } catch (error) {
        alert("Server connection failed!");
        console.error(error);
    }
}

// 5. Search and filter
searchInput.addEventListener("input", loadLeads);
statusFilter.addEventListener("change", loadLeads);

// 6. Logout
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
        try {
            const response = await fetch("/api/auth/logout", {
                method: "POST",
                credentials: "include"
            });

            if (response.ok) {
                window.location.href = "/login.html";
            } else {
                alert("Logout failed");
            }

        } catch (error) {
            alert("Server connection failed");
            console.error(error);
        }
    });
}

// 7. Load leads when the page opens
loadLeads();
