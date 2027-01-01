import { EquippedItemModel } from "./components/equipped";
import { TraitsModel } from "./components/traits";

let fields = foundry.data.fields;

export class ArmourModel extends EquippedItemModel
{
    static LOCALIZATION_PREFIXES = ["WH.Models.armour", "WH.Components.physical"];
    
    get traitsAvailable()
    {
        return game.wng.config.armourTraits;
    }

    static defineSchema() 
    {
        let schema = super.defineSchema();
        schema.category = new fields.StringField({initial: "armour"});
        const proficiencyChoices = {
            0: "PROFICIENCY.NONE",
            1: "PROFICIENCY.SINGLE",
            2: "PROFICIENCY.DOUBLE"
        };

        schema.rating = new fields.NumberField({
            initial: 0, min: 0, nullable: false
        });

        schema.ratingBonus = new fields.NumberField({
            initial: 0, nullable: false
        });

        schema.ratingProficiency = new fields.NumberField({
            initial: 0, nullable: false, choices: proficiencyChoices
        });

        schema.dodgePenalty = new fields.SchemaField({
            base: new fields.NumberField({
                initial: 0, min: 0, nullable: false
            }),
            bonus: new fields.NumberField({
                initial: 0, nullable: false
            }),
            proficiency: new fields.NumberField({
                initial: 0, nullable: false, choices: proficiencyChoices
            })
        });
        schema.base = new fields.NumberField({min : 0});
        schema.encumbrance = new fields.NumberField({initial: 0, min: 0});
        schema.layer = new fields.NumberField({initial: 0, min: 0});
        schema.flex = new fields.NumberField({initial: 0, min: 0});
        schema.traits = new fields.EmbeddedDataField(TraitsModel);

        schema.upgradeReferences = new fields.ArrayField(
            new fields.StringField(),
            {initial: []}
        );

        return schema;
    }

        get upgradeItems()
        {
            return this.upgradeReferences
            .map(uuid => {
                if (uuid.startsWith("Item."))
                    return game.items.get(uuid.slice(5));
            })
            .filter(item => item?.type === "armourUpgrade");
    }

    get ratingTotal() {
        const prof = this.parent.actor?.getProficiencyBonus(
            this.ratingProficiency
        ) ?? 0;

        return this.rating + this.ratingBonus + prof;
    }

    get dodgePenaltyTotal() {
        const prof = this.parent.actor?.getProficiencyBonus(
            this.dodgePenalty.proficiency
        ) ?? 0;

        return this.dodgePenalty.base + this.dodgePenalty.bonus + prof;
    }

    get heavy() {
        return Number(this.traits.has("armourHeavy")?.rating) || 0;
    }

    get bulk() {
        return Number(this.traits.has("bulk")?.rating) || 0;
    }

    get cumbersome() {
        return Number(this.traits.has("cumbersome")?.rating) || 0;
    }

    getOtherEffects()
    {
        return super.getOtherEffects().concat(this.traits.effects);
    }

    async toEmbed(config, options)
    {
        let html = `
        <h4>@UUID[${this.parent.uuid}]{${this.parent.name}}</h4>
        ${this.description}
        <p><strong>Value</strong>: ${this.value}</p>
        <p><strong>Rarity</strong>: ${this.Rarity}</p>
        <p><strong>Keywords</strong>: ${this.keywords.split(",").map(i => `<a class="keyword">${i.trim()}</a>`).join(", ")}</p>
        `;
    
        let div = document.createElement("div");
        div.style = config.style;
        div.innerHTML = await foundry.applications.ux.TextEditor.implementation.enrichHTML(`<div style="${config.style || ""}">${html}</div>`, {relativeTo : this, async: true, secrets : options.secrets})
        return div;
    }

}