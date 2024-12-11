export class DeletedEvent {
  id: number;
  inputs: any;

  constructor(id: number, inputs: any) {
    this.id = id;
    this.inputs = inputs;
  }
}
