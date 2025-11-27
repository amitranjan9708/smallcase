class Incident {
    constructor(id, projectName, description, assignedLevel, assignedEmployeeName) {
        this.id = id;
        this.projectName = projectName;
        this.description = description;
        this.assignedLevel = assignedLevel;
        this.assignedEmployeeName = assignedEmployeeName;
        this.status = "OPEN";
        this.createdAt = Date.now();
        this.ackAt = null;
    }
}

module.exports = Incident;
