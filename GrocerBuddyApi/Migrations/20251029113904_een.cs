using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GrocerBuddyApi.Migrations
{
    /// <inheritdoc />
    public partial class een : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "TownModel",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    TownName = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TownModel", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "RequesterInputs",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Email = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    TownModelId = table.Column<int>(type: "int", nullable: false),
                    Needs = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_RequesterInputs", x => x.Id);
                    table.ForeignKey(
                        name: "FK_RequesterInputs_TownModel_TownModelId",
                        column: x => x.TownModelId,
                        principalTable: "TownModel",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "SupplierInputs",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Email = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    TownModelId = table.Column<int>(type: "int", nullable: false),
                    Supermarket = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    RequestedDateTime = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SupplierInputs", x => x.Id);
                    table.ForeignKey(
                        name: "FK_SupplierInputs_TownModel_TownModelId",
                        column: x => x.TownModelId,
                        principalTable: "TownModel",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_RequesterInputs_TownModelId",
                table: "RequesterInputs",
                column: "TownModelId");

            migrationBuilder.CreateIndex(
                name: "IX_SupplierInputs_TownModelId",
                table: "SupplierInputs",
                column: "TownModelId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "RequesterInputs");

            migrationBuilder.DropTable(
                name: "SupplierInputs");

            migrationBuilder.DropTable(
                name: "TownModel");
        }
    }
}
