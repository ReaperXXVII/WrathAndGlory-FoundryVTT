import { RollDialog } from "./base-dialog";

export class CommonDialog extends RollDialog {

  static DEFAULT_OPTIONS = {
    position: {
        width: 600
    }
  };
  
  static PARTS = {
    common : {
        template : "systems/wrath-and-glory/templates/dialog/common-roll.hbs",
        fields: true
    },
    determination : {
      template : "systems/wrath-and-glory/templates/dialog/determination-roll.hbs",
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


    get skill() 
    {
      return this.data.skill;
    }

    get attribute() 
    {
      return this.data.attribute;
    }

    get title()
    {
      return this.context.title;
    }

    get tier()
    {
      return this.target ? this.target.system.advances.tier : this.actor.system.advances.tier;
    }

    static async setupData({attribute, skill, pool, wrath, dn}, actor, context={}, options={})
    {
        let dialogData = await super.setupData({pool, wrath, dn}, actor, context, options)
        dialogData.data.attribute = attribute || game.wng.config.skillAttribute[skill];
        dialogData.data.skill = skill;

        dialogData.context.title = this._constructTitle(dialogData);
        dialogData.data.item = context.item;
        dialogData.data.scripts = dialogData.data.scripts.concat(context.item?.getScripts("dialog") || []);
        
        return dialogData
    }

    static _constructTitle({data, fields, context})
    {
      let title = context.title
      if (!title && data.skill)
      {
        title = context.title || `${game.wng.config.skills[data.skill]} Test`
      }
      else if (!title && data.attribute)
      {
        title = context.title || `${game.wng.config.attributes[data.attribute]} Test`;
      }
      title += context.appendTitle || "";
      return title;
    }

    computeInitialFields()
    {
      super.computeInitialFields();
      if (this.data.skill || this.data.attribute)
      {
        const skill = this.actor.system.skills?.[this.data.skill];
        const attribute = skill?.attribute || this.data.attribute;
        const attributeTotal = this.actor.system.attributes?.[attribute]?.total;
        const pool = skill ? skill.total : attributeTotal;
        this.fields.pool = pool

        if (skill && Number.isFinite(Number(attributeTotal)) && attributeTotal != null)
        {
          // A skill's total already includes its attribute. The remainder is
          // its rating, base and bonus; do not count the attribute twice.
          const attributeValue = this._rollNumber(attributeTotal);
          const skillValue = this._rollNumber(pool) - attributeValue;
          this.tooltips.set("pool", attributeValue, game.wng.config.attributes[attribute] || attribute);
          this.tooltips.add("pool", skillValue, game.wng.config.skills[this.data.skill] || this.data.skill);
        }
        else
        {
          this.tooltips.set("pool", pool, game.wng.config.skills[this.data.skill] || game.wng.config.attributes[attribute]);
        }
      }
      else if (this.context.initialTooltip)
      {
        this.tooltips.set("pool", this.initialFields.pool, this.context.initialTooltip)
        // this.options.initialTooltip = game.wng.config.skills[this.data.skill] || game.wng.config.attributes[this.data.attribute]
      }

      // Capture the values before situational modifiers are applied. Target
      // defence and power DN can replace the difficulty baseline in subclasses.
      this._rollBaseValues = {};
      for (const field of this._rollFieldKeys())
        this._rollBaseValues[field] = this._readRollField(field);

      if (this.context.corruption)
      {
        let level = game.wng.config.corruptionLevels[this.actor.corruptionLevel]
        this.fields.difficulty += level.dn;
        this.tooltips.add("difficulty", level.dn, "Corruption Level")
      }
    }

    computeFields()
    {
      super.computeFields();
      if (this.actor.system.sustaining?.list.length)
      {
        this.tooltips.start(this);
        this.fields.difficulty += this.actor.system.sustaining.list.length * 2;
        this.tooltips.finish(this, "Sustaining Powers")
      }
    }

    // Numeric dialog rows. ED and AP keep their original nested value/dice
    // structure so damage rolls and existing dialog scripts remain compatible.
    _rollFieldKeys()
    {
        const keys = ["difficulty", "pool"];
        if (this.fields.damage !== undefined) keys.push("damage");
        if (this.fields.ed?.value !== undefined) keys.push("ed");
        if (this.fields.ap?.value !== undefined) keys.push("ap");
        return keys;
    }

    _readRollField(field, fields = this.fields)
    {
        return field === "ed" || field === "ap" ? fields?.[field]?.value : fields?.[field];
    }

    _writeRollField(field, value)
    {
        if (field === "ed" || field === "ap") this.fields[field].value = value;
        else this.fields[field] = value;
    }

    _rollNumber(value)
    {
        const number = Number(value);
        return Number.isFinite(number) ? Math.trunc(number) : 0;
    }

    _intrinsicRollValues()
    {
        return {};
    }

    // The inherited dialog first computes the effective fields, including
    // active effect scripts, range, aim, called shots, and other modifiers.
    // Show their difference from the intrinsic stat in the Bonus column,
    // rather than changing the Value column when a modifier is toggled.
    async _prepareContext(options)
    {
        const context = await super._prepareContext(options);
        this._manualRollAdjustments ??= {};
        this._manualRollRows = {};
        const intrinsic = this._intrinsicRollValues();
        const nativeTooltips = this.tooltips.getTooltips?.() ?? context.tooltips ?? {};

        for (const field of this._rollFieldKeys())
        {
            if (field === "difficulty" && this.context.noDn) continue;
            const computed = this._readRollField(field);
            const hasBase = Object.prototype.hasOwnProperty.call(this._rollBaseValues || {}, field);
            const initial = hasBase ? this._rollBaseValues[field] : this._readRollField(field, this.initialFields);
            const statAddition = this._rollNumber(intrinsic[field]);
            const base = field === "difficulty" && (hasBase ? initial === null : computed === null)
                ? null : initial == null ? this._rollNumber(computed) : this._rollNumber(initial) + statAddition;
            const automaticBonus = this._rollNumber(computed) - this._rollNumber(base);

            this._manualRollAdjustments[field] ??= {offset: 0, bonus: 0, valueEdited: false};
            this._manualRollRows[field] = {
                base,
                automaticBonus,
                baseTooltip: String(nativeTooltips[field] ?? ""),
                computedWasNull: computed === null
            };
            this._applyManualRollRow(field);
        };

        context.rollRows = this._manualRollRows;
        context.fields = this.fields;
        context.tooltips = nativeTooltips;
        return context;
    }

    _manualRollNotes(field)
    {
        const row = this._manualRollRows[field];
        const adjustment = this._manualRollAdjustments[field];
        // Report the current adjustment only, never the history of edits.
        return [
            [adjustment.offset, "Manual Value"],
            [adjustment.bonus, "Manual Bonus"],
            [row.clamp, "Minimum Dice Pool"]
        ].filter(([value]) => value !== 0);
    }

    _rollNoteList(notes)
    {
        if (!notes.length) return "";
        return "<ul>" + notes.map(([value, label]) =>
            `<li>${label} (${value > 0 ? "+" : ""}${value})</li>`).join("") + "</ul>";
    }

    _applyManualRollRow(field)
    {
        const row = this._manualRollRows[field];
        const adjustment = this._manualRollAdjustments[field];
        row.value = row.base === null && !adjustment.valueEdited
            ? null : this._rollNumber(row.base) + adjustment.offset;
        row.bonus = row.automaticBonus + adjustment.bonus;
        const raw = row.value === null && row.bonus === 0 && row.computedWasNull
            ? null : this._rollNumber(row.value) + row.bonus;
        row.total = field === "pool" ? Math.max(0, raw) : raw;
        row.clamp = field === "pool" ? row.total - raw : 0;

        this._writeRollField(field, row.total);
        // Keep the library's original automatic breakdown intact. Add a
        // fresh list of net manual adjustments to it on each edit.
        row.tooltip = row.baseTooltip + this._rollNoteList(this._manualRollNotes(field));
    }

    createBreakdown()
    {
        const breakdown = super.createBreakdown();
        const labels = {difficulty: "DN", pool: "Dice Pool", damage: "Damage", ed: "ED", ap: "AP"};
        const notes = Object.keys(this._manualRollRows || {}).flatMap(field =>
            this._manualRollNotes(field).map(([value, label]) => [value, `${labels[field]}: ${label}`]));
        if (notes.length)
            breakdown.modifiersBreakdown = (breakdown.modifiersBreakdown || "") + this._rollNoteList(notes);
        return breakdown;
    }

    async _onRender(...args)
    {
        await super._onRender(...args);
        this._manualRollListeners?.abort();
        this._manualRollListeners = new AbortController();

        for (const [field, row] of Object.entries(this._manualRollRows || {}))
        {
            const group = this.element.querySelector(`[data-roll-field="${field}"]`);
            if (!group) continue;
            const value = group.querySelector("[data-roll-value]");
            const bonus = group.querySelector("[data-roll-bonus]");
            const total = group.querySelector("[data-roll-total]");
            if (!value || !bonus || !total) continue;

            const updateTotal = event =>
            {
                if (event.target !== value && event.target !== bonus) return;
                event.stopPropagation();
                const adjustment = this._manualRollAdjustments[field];
                if (event.target === value)
                {
                    adjustment.offset = this._rollNumber(value.value) - this._rollNumber(row.base);
                    adjustment.valueEdited = true;
                }
                else
                {
                    // The displayed Bonus includes automatic modifiers.
                    // Store only the manual difference so future toggles
                    // change the automatic part without losing the edit.
                    adjustment.bonus = this._rollNumber(bonus.value) - row.automaticBonus;
                }

                this._applyManualRollRow(field);
                total.value = row.total ?? "";
                group.dataset.tooltip = row.tooltip;
                if (event.type === "change")
                {
                    value.value = row.value ?? "";
                    bonus.value = row.bonus;
                }
            };

            group.dataset.tooltip = row.tooltip;
            const options = {capture: true, signal: this._manualRollListeners.signal};
            group.addEventListener("input", updateTotal, options);
            group.addEventListener("change", updateTotal, options);
        }
    }

    _configureRenderParts(options) 
    {
        let parts = super._configureRenderParts(options);
        if (!this.context.determination)
        {
            delete parts.determination;
        }
        return parts;
    }
  
    _defaultFields() 
    {
        return foundry.utils.mergeObject({
          pool : 1,
          wrath : 1,
          difficulty : 3,
        }, super._defaultFields());
    }
  }
  