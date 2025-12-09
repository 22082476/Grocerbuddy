using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GrocerBuddyApi.Migrations
{
    /// <inheritdoc />
    public partial class init : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_BuddyTrips_SupplierInputsId",
                table: "BuddyTrips");

            migrationBuilder.CreateIndex(
                name: "IX_BuddyTrips_SupplierInputsId",
                table: "BuddyTrips",
                column: "SupplierInputsId",
                unique: true,
                filter: "\"SupplierInputsId\" IS NOT NULL");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_BuddyTrips_SupplierInputsId",
                table: "BuddyTrips");

            migrationBuilder.CreateIndex(
                name: "IX_BuddyTrips_SupplierInputsId",
                table: "BuddyTrips",
                column: "SupplierInputsId",
                unique: true,
                filter: "SupplierInputsId IS NOT NULL");
        }
    }
}
