import { AttackDialog } from "./attack-dialog.js";

export class AbilityDialog extends AttackDialog {

  get ability() 
  {
    return this.data.ability;
  }

  static PARTS = {
    common : {
        template : "systems/wrath-and-glory/templates/dialog/common-roll.hbs",
        fields: true
    },
    attack : {
      template : "systems/wrath-and-glory/templates/dialog/ability-roll.hbs",
      fields: true
    },
    mode : {
        template : "modules/warhammer-lib/templates/apps/dialog/dialog-mode.hbs",
        fields: true
    },
    modifiers : {
        template : "modules/warhammer-lib/templates/partials/dialog-modifiers.hbs",
        modifiers: true
    },
    footer : {
        template : "templates/generic/form-footer.hbs"
    }
};

async _prepareContext(options)
{
  let context = await super._prepareContext(options);
  return context;
}

  static async setupData(ability, actor, context={}, options)
  {
      if (typeof ability == "string")
      {
        ability = actor.items.get(ability) || await fromUuid(ability);
      }

      let skill = ability.getSkillFor();
      let attribute = ability.getSkillFor(actor).attribute;

      let dialogData = await super.setupData({skill, attribute}, actor, context, options);

      dialogData.data.item = ability;
      dialogData.data.ability = ability;
      dialogData.data.scripts = dialogData.data.scripts.concat(ability?.getScripts("dialog"));
      foundry.utils.setProperty(dialogData, "fields.ed.dice",  ability.system.damage.ed.dice);
      foundry.utils.setProperty(dialogData, "fields.ap.dice",  ability.system.damage.ap.dice);

      context.title = `${ability.name} Test`

      return dialogData;
  }

  computeFields()
  {
    super.computeFields();
    const intrinsic = this._intrinsicRollValues();
    this.tooltips.start(this)
    this.fields.pool += intrinsic.pool;
    this.fields.damage += intrinsic.damage;
    this.fields.ed.value += intrinsic.ed;
    this.fields.ap.value += intrinsic.ap;

    this.tooltips.finish(this, "Ability")
  }

  computeInitialFields()
  {
    super.computeInitialFields();
    this.computeTargets();
  }


  computeTargets()
  {
    if (this.ability.system.traits.has("blast"))
    {
      this.fields.difficulty = 3
      this._rollBaseValues.difficulty = this.fields.difficulty;
      this.tooltips.set("difficulty", 3, "Blast", true)
    }
  }
}
