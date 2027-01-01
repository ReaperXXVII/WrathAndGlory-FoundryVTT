import { StandardActorSheet } from "./standard";

export class AgentSheet extends StandardActorSheet {
    static DEFAULT_OPTIONS = {
        actions : {
          rollObjective : this._onRollObjective
        },
        defaultTab: "stats"
      }   

      static PARTS = {
        header : {scrollable: [""], template : 'systems/wrath-and-glory/templates/actor/agent/agent-header.hbs', classes: ["sheet-header"] },
        tabs: { scrollable: [""], template: 'templates/generic/tab-navigation.hbs' },
        stats: { scrollable: [""], template: 'systems/wrath-and-glory/templates/actor/actor-stats.hbs' },
        combat: { scrollable: [""], template: 'systems/wrath-and-glory/templates/actor/actor-combat.hbs' },
        abilities: { scrollable: [""], template: 'systems/wrath-and-glory/templates/actor/actor-abilities.hbs' },
        gear: { scrollable: [""], template: 'systems/wrath-and-glory/templates/actor/actor-gear.hbs' },
        effects: { scrollable: [""], template: 'systems/wrath-and-glory/templates/actor/actor-effects.hbs' },
        advancement: {scrollable: [""],template: "systems/wrath-and-glory/templates/actor/agent/agent-advancement.hbs"},
        notes: { scrollable: [""], template: 'systems/wrath-and-glory/templates/actor/agent/agent-notes.hbs' },
      }

      
      static TABS = {
        stats: {
          id: "main",
          group: "primary",
          label: "TAB.STATS",
        },
        combat: {
          id: "combat",
          group: "primary",
          label: "TAB.COMBAT",
        },
        abilities: {
          id: "abilities",
          group: "primary",
          label: "TAB.ABILITIES",
        },
        effects: {
          id: "effects",
          group: "primary",
          label: "TAB.EFFECTS",
        },
        gear: {
          id: "gear",
          group: "primary",
          label: "TAB.GEAR",
        },
        advancement: {
          id: "advancement",
          group: "primary",
          label: "TAB.ADVANCEMENT",
        },
        notes: {
          id: "notes",
          group: "primary",
          label: "TAB.NOTES",
        }
      }

    async _handleEnrichment()
    {
        const enrichment = await super._handleEnrichment();

        enrichment.system ??= {};

        enrichment.system.advancementNotes =
            await foundry.applications.ux.TextEditor.enrichHTML(
                this.actor.system.advancementNotes ?? "",
                {
                    async: true,
                    secrets: this.actor.isOwner,
                    relativeTo: this.actor
                }
            );

        return enrichment;
    }

      //#region Manual XP Spending

    async _onRender(context, options)
    {
        await super._onRender(context, options);

        this._xpSpentListeners?.abort();
        this._xpSpentListeners = new AbortController();

        for (const input of this.element.querySelectorAll("[data-xp-spent]"))
        {
            input.disabled = !this.actor.isOwner;

            input.addEventListener("change", async (event) => {

                event.stopPropagation();

                if (!this.actor.isOwner)
                    return;

                const path = input.dataset.xpSpent;

                if (!["system.experience", "system.trainingExperience"].includes(path))
                    return;

                const key = path.split(".")[1];

                const resource = this.actor.system[key];

                const desiredSpent = input.valueAsNumber;

                if (!Number.isFinite(desiredSpent) || desiredSpent < 0)
                {
                    input.value = resource.spent;
                    return;
                }

                const storedSpent =
                    this.actor._source.system[key]?.spent ?? 0;

                const automaticSpent =
                    resource.spent - storedSpent;

                const manualSpent =
                    desiredSpent - automaticSpent;

                await this.actor.update({
                    [`${path}.spent`]: manualSpent
                });

            }, {
                signal: this._xpSpentListeners.signal
            });
        }
    }

    //#region Advancement Context

        async _prepareContext(options)
    {
        let context = await super._prepareContext(options);

        this._attributeAndSkillTooltips(context);

        context.experienceRows = [
        {
            label: "RESOURCE.EXPERIENCE",
            path: "system.experience",
            data: this.actor.system.experience,
            spentTooltip: this._getXPSpentTooltip("experience")
        },
        {
            label: "RESOURCE.TRAINING_EXPERIENCE",
            path: "system.trainingExperience",
            data: this.actor.system.trainingExperience,
            spentTooltip: this._getXPSpentTooltip("trainingExperience")
        }
    ];

        context.archetypeRows = Array.from({length: 5}, (_, i) => {

            const tier = i + 1;

            const item = this.actor.itemTypes.archetype.find(
                a => a.system.tier === tier
            );

            return {
                tier: tier,
                id: item?.id,
                name: item?.name ?? "",
                cost: item?.system.cost ?? "",
                locked: tier > this.actor.system.advances.tier
            };
        });

        return context;
    }
    //#endregion

_getXPSpentTooltip(key)
{
    const resource = this.actor.system[key];

    const entries = [];

    const localize = label => game.i18n.localize(label);

    const addCost = (label, cost) => {

        cost = Number(cost ?? 0);

        if (Number.isFinite(cost) && cost !== 0)
        {
            entries.push({label, cost});
        }
    };

    //#region Automatic Experience Costs

    if (key === "experience")
    {
        // Attribute Costs

        for (const [id, label] of Object.entries(game.wng.config.attributes))
        {
            addCost(
                localize(label),
                this.actor.system.attributes[id]?.cost
            );
        }

        // Skill Costs

        for (const [id, label] of Object.entries(game.wng.config.skills))
        {
            addCost(
                localize(label),
                this.actor.system.skills[id]?.cost
            );
        }

        // Item Costs

        const itemTypes = [
            "talent",
            "psychicPower",
            "archetype",
            "ability",
            "ascension"
        ];

        for (const type of itemTypes)
        {
            for (const item of this.actor.itemTypes[type] ?? [])
            {
                addCost(
                    `${localize(`TYPES.Item.${type}`)}: ${item.name}`,
                    item.cost
                );
            }
        }
    }

    //#endregion

    //#region Manual Adjustment

    const manualSpent = Number(
        this.actor._source.system[key]?.spent ?? 0
    );

    const listedCosts = entries.reduce(
        (sum, entry) => sum + entry.cost,
        0
    );

    const otherCosts =
        resource.spent - manualSpent - listedCosts;

    addCost(
        localize("XP.OTHER_COSTS"),
        otherCosts
    );

    addCost(
        localize("XP.MANUAL_ADJUSTMENT"),
        manualSpent
    );

    //#endregion

    //#region Tooltip

    if (!entries.length)
        return "";

    const escapeHTML = value => String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

    const list = entries.map(({label, cost}) =>

        `<li>${escapeHTML(label)}: ${cost > 0 ? "+" : ""}${cost} XP</li>`

    ).join("");

    return `
        <strong>
            ${escapeHTML(localize("HEADER.SPENT"))}:
            ${resource.spent} XP
        </strong>
        <ul>${list}</ul>
    `;

    //#endregion
}

      _attributeAndSkillTooltips(context) {

        for (let attribute of Object.values(context.system.attributes)) {
            attribute.tooltip = `Rating: ${attribute.rating} | Advance Cost: ${game.wng.utility.getAttributeCostIncrement(attribute.rating + 1)} | Current XP: ${this.actor.experience.current}`
        }

        for (let skill of Object.values(context.system.skills)) {
            skill.tooltip = `Rating: ${skill.rating} | Advance Cost: ${game.wng.utility.getSkillCostIncrement(skill.rating + 1)} | Current XP: ${this.actor.experience.current}`
        }
    }

    static _onRollObjective(ev, target)
    {
      if (this.actor.system.faction.document)
      {
          let objectives = this.actor.system.faction.document.system.objectives;
          let rolled = objectives[Math.floor(CONFIG.Dice.randomUniform() * objectives.length)];
          this.actor.update({"system.bio.objective" : rolled});
      }
    }


}
