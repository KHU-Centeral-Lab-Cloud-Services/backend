export class CreatedEvent {
  id: number;
  inputs: any;

  constructor(id: number, inputs = null) {
    this.id = id;
    this.inputs = inputs;
  }
}
