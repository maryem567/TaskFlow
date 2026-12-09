
import { Component, input, output, effect } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Project, ProjectStatus } from '../../models/project.model';

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './project-form.html',
  styleUrl: './project-form.css'
})
export class ProjectForm {

  projectToEdit = input<Project | null>(null);

  projectSubmit = output<Project>();

  unsavedChangesChange = output<boolean>();

  statuses: ProjectStatus[] = [
    'En attente',
    'En cours',
    'Terminé'
  ];

  project: Project = {
    id: 0,
    name: '',
    description: '',
    status: 'En attente',
    tasks: [],
    startDate: '',
    budget: 0
  };

  private initialProject = '';

  constructor() {
    effect(() => {
      const selectedProject = this.projectToEdit();

      if (selectedProject) {
        this.project = { ...selectedProject };
      } else {
        this.project = {
          id: 0,
          name: '',
          description: '',
          status: 'En attente',
          tasks: [],
          startDate: '',
          budget: 0
        };
      }

      this.initialProject = JSON.stringify(this.project);
      this.unsavedChangesChange.emit(false);
    });
  }

  onFormChange(): void {
    const currentProject = JSON.stringify(this.project);

    this.unsavedChangesChange.emit(
      currentProject !== this.initialProject
    );
  }

  onSubmit(form: NgForm): void {
    if (form.invalid) {
      return;
    }

    this.projectSubmit.emit({ ...this.project });
  }

  markAsSaved(): void {
    this.initialProject = JSON.stringify(this.project);
    this.unsavedChangesChange.emit(false);
  }

  resetForm(form: NgForm): void {
    const selectedProject = this.projectToEdit();

    if (selectedProject) {
      this.project = { ...selectedProject };
    } else {
      this.project = {
        id: 0,
        name: '',
        description: '',
        status: 'En attente',
        tasks: [],
        startDate: '',
        budget: 0
      };
    }

    this.initialProject = JSON.stringify(this.project);
    this.unsavedChangesChange.emit(false);

    form.resetForm({
      general: {
        name: this.project.name,
        description: this.project.description,
        status: this.project.status,
        startDate: this.project.startDate
      },
      financial: {
        budget: this.project.budget
      }
    });
  }
}
