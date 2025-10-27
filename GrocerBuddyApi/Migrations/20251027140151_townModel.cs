using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GrocerBuddyApi.Migrations
{
    /// <inheritdoc />
    public partial class townModel : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Town",
                table: "SupplierInputs");

            migrationBuilder.DropColumn(
                name: "Town",
                table: "RequesterInputs");

            migrationBuilder.AddColumn<string>(
                name: "TownModelId",
                table: "SupplierInputs",
                type: "nvarchar(450)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "TownModelId",
                table: "RequesterInputs",
                type: "nvarchar(450)",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "TownModel",
                columns: table => new
                {
                    Id = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    TownName = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TownModel", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_SupplierInputs_TownModelId",
                table: "SupplierInputs",
                column: "TownModelId");

            migrationBuilder.CreateIndex(
                name: "IX_RequesterInputs_TownModelId",
                table: "RequesterInputs",
                column: "TownModelId");

            migrationBuilder.AddForeignKey(
                name: "FK_RequesterInputs_TownModel_TownModelId",
                table: "RequesterInputs",
                column: "TownModelId",
                principalTable: "TownModel",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_SupplierInputs_TownModel_TownModelId",
                table: "SupplierInputs",
                column: "TownModelId",
                principalTable: "TownModel",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_RequesterInputs_TownModel_TownModelId",
                table: "RequesterInputs");

            migrationBuilder.DropForeignKey(
                name: "FK_SupplierInputs_TownModel_TownModelId",
                table: "SupplierInputs");

            migrationBuilder.DropTable(
                name: "TownModel");

            migrationBuilder.DropIndex(
                name: "IX_SupplierInputs_TownModelId",
                table: "SupplierInputs");

            migrationBuilder.DropIndex(
                name: "IX_RequesterInputs_TownModelId",
                table: "RequesterInputs");

            migrationBuilder.DropColumn(
                name: "TownModelId",
                table: "SupplierInputs");

            migrationBuilder.DropColumn(
                name: "TownModelId",
                table: "RequesterInputs");

            migrationBuilder.AddColumn<string>(
                name: "Town",
                table: "SupplierInputs",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Town",
                table: "RequesterInputs",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");
        }
    }
}
