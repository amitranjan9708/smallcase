const Project = require("./models/Project");
const Employee = require("./models/Employee");
const Incident = require("./models/Incident");

class AlertingSystem {
    constructor() {
        this.projectByName = new Map();
        this.employeeByName = new Map();
        this.incidentById = new Map();
        this.nextIncidentId = 1;
    }



    addProject(name) {
        if (this.projectByName.has(name)) {
            return { status: "failure", error: "project exists" };
        }
        const project = new Project(name);
        this.projectByName.set(name, project);
        return { status: "success" };



    }

    addEmployee(employeeName, emailId, empLevel) {
        if (this.employeeByName.has(employeeName)) {
            return { status: "failure", error: "employew exists" };
        }


        const level = Number(empLevel);
        if (Number.isNaN(level)) {
            return { status: "failure", error: "invalld level" };
        }
        const employee = new Employee(employeeName, emailId, level);
        this.employeeByName.set(employeeName, employee);
        return { status: "success" };

    }

    assignProject(projectName, employeeName) {
        const project = this.projectByName.get(projectName);
        if (!project) return { status: "failure", error: "protect not found" };

        const employee = this.employeeByName.get(employeeName);
        if (!employee) return { status: "failure", error: "employies not found" };




        const level = employee.level;

        if (project.employeesByLevel.has(level)) {
            const emp = project.employeesByLevel.get(level);
            return { status: "failure", error: `Level ${level} already asssigned to ${emp}` };
        }

        project.employeesByLevel.set(level, employeeName);
        return { status: "success" };

    }

    createIncident(projectName, incidentDescription) {
        const project = this.projectByName.get(projectName);
        if (!project) return { status: "failure", error: "project not found" };

        const START = 0;
        if (!project.employeesByLevel.has(START)) {



            return { status: "failure", error: "no level 0 employee" };
        }

        const employeeName = project.employeesByLevel.get(START);
        const id = this.nextIncidentId++;

        const incident = new Incident(
            id,
            projectName,
            incidentDescription,
            START,
            employeeName
        );

        this.incidentById.set(id, incident);
        this.mockNotify(incident);


        return {
            status: "success",
            id: incident.id

        };
    }

    notifyIncident(projectName, incidentId) {
        const incident = this.getIncidentChecked(projectName, incidentId);

        if (incident.status !== "OPEN") {
            return { status: "failure", error: "not open" };
        }

        this.mockNotify(incident);

        const emp = this.employeeByName.get(incident.assignedEmployeeName);

        return {
            status: "success",
            level: incident.assignedLevel,
            emp: emp ? emp.toJSON() : null
        };
    }

    escalateIncident(projectName, incidentId) {
        const incident = this.getIncidentChecked(projectName, incidentId);
        if (incident.status !== "OPEN") 
            {
            return { status: "failure", error: "not open" };
        }

        const project = this.projectByName.get(projectName);
        const nextLevel = this.findNextLevel(project, incident.assignedLevel);

        if (nextLevel === null) {
            incident.status = "UNRESOLVED";
            return { status: "failure",
                 error: "no higher level" };
        }

        const nextEmp = project.employeesByLevel.get(nextLevel);


        incident.assignedLevel = nextLevel;

        incident.assignedEmployeeName = nextEmp;

        this.mockNotify(incident);

        const emp = this.employeeByName.get(nextEmp);

        return {
            status: "success",
            level: nextLevel,
            emp: emp ? emp.toJSON() : null
        };
    }

    ackIncident(projectName, incidentId, level) {
        const incident = this.getIncidentChecked(projectName, incidentId);

        if (incident.status !== "OPEN") {
            return { status: "failure", error: "not open" };
        }

        if (incident.assignedLevel !== Number(level)) {
            return { status: "failure", error: "wrong level" };
        }

        incident.status = "ACKNOWLEDGED";
        incident.ackAt = new Date();

        return { status: "success" };
    }

    getIncidentChecked(projectName, incidentId) {
        const id = Number(incidentId);
        if (Number.isNaN(id)) throw new Error("invalid id");

        const inc = this.incidentById.get(id);
        if (!inc) throw new Error("incident not found");
        if (inc.projectName !== projectName) throw new Error("wrong project");

        return inc;
    }

    findNextLevel(project, currentLevel) {
        const levels = Array.from(project.employeesByLevel.keys()).sort((a, b) => a - b);
        for (const lvl of levels) {
            if (lvl > currentLevel) return lvl;
        }
        return null;
    }

    mockNotify(incident) {
        console.log("notify:", incident.id, incident.assignedEmployeeName);
    }
}



const s = new AlertingSystem();

console.log(s.addProject("p1"));

console.log(s.addEmployee("amit", "amit@gmail.com", 0));
console.log(s.addEmployee("raj", "raj@gmail.com", 1));   
console.log(s.addEmployee("sam", "sam@gmail.com", 2));   

console.log(s.assignProject("p1", "amit"));
console.log(s.assignProject("p1", "raj"));
console.log(s.assignProject("p1", "sam"));

console.log(s.createIncident("p1", "gateway down"));

console.log(s.notifyIncident("p1", 1));

console.log(s.escalateIncident("p1", 1)); 
console.log(s.escalateIncident("p1", 1)); 

console.log(s.ackIncident("p1", 1, 2));   

