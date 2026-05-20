import Matter from 'matter-js';
import type { Instruction, BodyDef } from '../types';

export class PreviewEngine {
  private engine: Matter.Engine;
  private runner: Matter.Runner;
  private render: Matter.Render | null = null;
  private container: HTMLElement | null = null;

  constructor() {
    this.engine = Matter.Engine.create({
      gravity: { x: 0, y: 1, scale: 0.001 },
    });
    this.runner = Matter.Runner.create();
  }

  mount(container: HTMLElement) {
    this.container = container;
    const width = container.clientWidth;
    const height = container.clientHeight;

    this.render = Matter.Render.create({
      element: container,
      engine: this.engine,
      options: {
        width,
        height,
        wireframes: false,
        background: '#111111',
      },
    });

    this.addBoundaries(width, height);
    Matter.Runner.run(this.runner, this.engine);
    Matter.Render.run(this.render);
  }

  unmount() {
    if (this.render) {
      Matter.Render.stop(this.render);
      this.render.canvas.remove();
      this.render = null;
    }
    Matter.Runner.stop(this.runner);
    Matter.Engine.clear(this.engine);
  }

  reset() {
    Matter.Composite.clear(this.engine.world, false, true);
    if (this.container && this.render) {
      const width = this.container.clientWidth;
      const height = this.container.clientHeight;
      this.render.options.width = width;
      this.render.options.height = height;
      this.render.canvas.width = width;
      this.render.canvas.height = height;
      this.addBoundaries(width, height);
    }
  }

  execute(instructions: Instruction[]) {
    this.reset();
    for (const inst of instructions) {
      if (inst.operation === 'spawn') {
        for (let i = 0; i < inst.count; i++) {
          for (const b of inst.bodies) {
            const body = this.createBody(b);
            if (body) {
              Matter.Body.setVelocity(body, {
                x: (Math.random() - 0.5) * 10,
                y: (Math.random() - 0.5) * 10,
              });
              Matter.Composite.add(this.engine.world, body);
            }
          }
        }
      }
    }
  }

  private createBody(def: BodyDef): Matter.Body | null {
    if (def.type === 'circle' && def.r) {
      return Matter.Bodies.circle(def.x, def.y, def.r, {
        restitution: 0.8,
        render: { fillStyle: def.color },
      });
    }
    if (def.type === 'rect' && def.w && def.h) {
      return Matter.Bodies.rectangle(def.x, def.y, def.w, def.h, {
        restitution: 0.6,
        render: { fillStyle: def.color },
      });
    }
    return null;
  }

  private addBoundaries(width: number, height: number) {
    const wallOptions = { isStatic: true, render: { fillStyle: '#222222' } };
    const thickness = 60;
    Matter.Composite.add(this.engine.world, [
      Matter.Bodies.rectangle(width / 2, height + thickness / 2 - 10, width, thickness, wallOptions),
      Matter.Bodies.rectangle(width / 2, -thickness * 2, width, thickness, wallOptions),
      Matter.Bodies.rectangle(-thickness / 2, height / 2, thickness, height, wallOptions),
      Matter.Bodies.rectangle(width + thickness / 2, height / 2, thickness, height, wallOptions),
    ]);
  }
}
