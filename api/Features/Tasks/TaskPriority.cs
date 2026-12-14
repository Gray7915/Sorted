namespace Api.Features.Tasks;

using System.Text.Json.Serialization;

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum TaskPriority
{
	Urgent = 0,
	High = 1,
	Medium = 2,
	Low = 3
}