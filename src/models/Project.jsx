class Project {
	constructor({ id, projectName, projectOwner, startDate, endDate }) {
		this.id = id;
		this.projectName = projectName;
		this.projectOwner = projectOwner;
		this.startDate = startDate;
		this.endDate = endDate;
	}

	static fromResponse(data) {
		return new Project({
			id: data.id,
			projectName: data.projectName,
			projectOwner: data.projectOwner,
			startDate: data.startDate,
			endDate: data.endDate,
		});
	}

	static fromForm(values) {
		return new Project({
			projectName: values.projectName,
			projectOwner: values.projectOwner,
			startDate: values.startDate,
			endDate: values.endDate,
		});
	}

	toPayload() {
		return {
			projectName: this.projectName,
			projectOwner: this.projectOwner,
			startDate: this.startDate,
			endDate: this.endDate,
		};
	}
}

export default Project;
